import { APP_BASE_HREF } from '@angular/common';
import { CommonEngine } from '@angular/ssr';
import express from 'express';
import { fileURLToPath } from 'node:url';
import { dirname, join, resolve } from 'node:path';
import AppServerModule from './src/main.server';

interface ContactEnquiry {
  name: string;
  email: string;
  phone: string;
  company: string;
  subject: string;
  message: string;
}

interface RateLimitEntry {
  windowStartedAt: number;
  requestCount: number;
}

const contactRateLimits = new Map<string, RateLimitEntry>();
const contactRateLimitWindowMs = 15 * 60 * 1000;
const contactRateLimitMaxRequests = 5;
let lastEmailJsRequestAt = 0;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isWithinContactRateLimit(ip: string, now: number): boolean {
  for (const [key, entry] of contactRateLimits) {
    if (now - entry.windowStartedAt >= contactRateLimitWindowMs) {
      contactRateLimits.delete(key);
    }
  }

  const entry = contactRateLimits.get(ip);
  if (!entry || now - entry.windowStartedAt >= contactRateLimitWindowMs) {
    contactRateLimits.set(ip, { windowStartedAt: now, requestCount: 1 });
    return true;
  }

  if (entry.requestCount >= contactRateLimitMaxRequests) {
    return false;
  }

  entry.requestCount += 1;
  return true;
}

function parseContactEnquiry(value: unknown): ContactEnquiry | null {
  if (!isRecord(value)) {
    return null;
  }

  const fields = ['name', 'email', 'phone', 'company', 'subject', 'message', 'website'];
  if (fields.some((field) => typeof value[field] !== 'string')) {
    return null;
  }

  const name = (value['name'] as string).trim();
  const email = (value['email'] as string).trim();
  const phone = (value['phone'] as string).trim();
  const company = (value['company'] as string).trim();
  const subject = (value['subject'] as string).trim();
  const message = (value['message'] as string).trim();
  const website = (value['website'] as string).trim();

  if (
    website ||
    name.length < 2 ||
    name.length > 100 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    email.length > 254 ||
    !/^\+?[0-9\s().-]{7,20}$/.test(phone) ||
    company.length > 120 ||
    subject.length < 1 ||
    subject.length > 150 ||
    /[\r\n]/.test(subject) ||
    message.length < 10 ||
    message.length > 5000
  ) {
    return null;
  }

  return { name, email, phone, company, subject, message };
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => {
    const replacements: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    };
    return replacements[character];
  });
}

// The Express app is exported so that it can be used by serverless Functions.
export function app(): express.Express {
  const server = express();
  const serverDistFolder = dirname(fileURLToPath(import.meta.url));
  const browserDistFolder = resolve(serverDistFolder, '../browser');
  const indexHtml = join(serverDistFolder, 'index.server.html');

  const commonEngine = new CommonEngine();

  server.set('view engine', 'html');
  server.set('views', browserDistFolder);

  server.post('/api/contact', express.json({ limit: '32kb' }), async (req, res) => {
    const now = Date.now();
    const enquiry = parseContactEnquiry(req.body);
    if (!enquiry) {
      res.status(400).json({ message: 'Please check the enquiry details and try again.' });
      return;
    }

    const serviceId = process.env['EMAILJS_SERVICE_ID'];
    const templateId = process.env['EMAILJS_TEMPLATE_ID'];
    const publicKey = process.env['EMAILJS_PUBLIC_KEY'];
    const privateKey = process.env['EMAILJS_PRIVATE_KEY'];
    const recipient = process.env['CONTACT_RECIPIENT_EMAIL'] || 'cskautomation679@gmail.com';
    if (!serviceId || !templateId || !publicKey || !privateKey) {
      console.error('Contact email delivery is unavailable: EmailJS server configuration is incomplete.');
      res.status(503).json({ message: 'The enquiry service is temporarily unavailable. Please contact AMPAL by phone or email.' });
      return;
    }

    if (now - lastEmailJsRequestAt < 1000) {
      res.status(429).json({ message: 'Please wait a moment before sending another enquiry.' });
      return;
    }

    const clientIp = req.ip ?? req.socket.remoteAddress ?? 'unknown';
    if (!isWithinContactRateLimit(clientIp, now)) {
      res.status(429).json({ message: 'Too many requests. Please try again later.' });
      return;
    }

    lastEmailJsRequestAt = now;
    const submittedAt = new Date(now).toISOString();
    const company = enquiry.company || 'Not provided';

    try {
      const delivery = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          service_id: serviceId,
          template_id: templateId,
          user_id: publicKey,
          accessToken: privateKey,
          template_params: {
            to_email: recipient,
            reply_to: enquiry.email,
            from_name: enquiry.name,
            from_email: enquiry.email,
            phone: enquiry.phone,
            company,
            subject: enquiry.subject,
            message: enquiry.message,
            message_html: escapeHtml(enquiry.message).replace(/\n/g, '<br>'),
            submitted_at: submittedAt
          }
        }),
        signal: AbortSignal.timeout(10000)
      });

      if (!delivery.ok) {
        const deliveryError = (await delivery.text()).replace(/[\r\n\t]+/g, ' ').slice(0, 300);
        console.error(`EmailJS rejected a contact enquiry with status ${delivery.status}: ${deliveryError}`);
        if (delivery.status === 429) {
          res.status(429).json({ message: 'Please wait a moment before sending another enquiry.' });
          return;
        }
        res.status(502).json({ message: 'Your enquiry could not be delivered. Please email or call AMPAL directly.' });
        return;
      }

      res.status(200).json({ message: 'Enquiry accepted for delivery.' });
    } catch (error) {
      console.error(
        'EmailJS contact enquiry request failed:',
        error instanceof Error ? error.message : 'Unknown delivery error.'
      );
      res.status(502).json({ message: 'Your enquiry could not be delivered. Please email or call AMPAL directly.' });
    }
  });

  // Serve static files from /browser
  server.get('*.*', express.static(browserDistFolder, {
    maxAge: '1y'
  }));

  // All regular routes use the Angular engine
  server.get('*', (req, res, next) => {
    const { protocol, originalUrl, baseUrl, headers } = req;

    commonEngine
      .render({
        bootstrap: AppServerModule,
        documentFilePath: indexHtml,
        url: `${protocol}://${headers.host}${originalUrl}`,
        publicPath: browserDistFolder,
        providers: [{ provide: APP_BASE_HREF, useValue: baseUrl }],
      })
      .then((html) => res.send(html))
      .catch((err) => next(err));
  });

  return server;
}

function run(): void {
  const port = process.env['PORT'] || 4000;

  // Start up the Node server
  const server = app();
  server.listen(port, () => {
    console.log(`Node Express server listening on http://localhost:${port}`);
  });
}

run();
