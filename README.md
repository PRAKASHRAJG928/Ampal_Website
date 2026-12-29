# AMPAL India Web

Angular 17 application for AMPAL Freeze Products LLP. The site presents AMPAL's
commercial freezer range and company information, supports product enquiries,
and renders pages with Angular SSR.

## Requirements

- Node.js 20.9 or newer
- npm (use the version shipped with your Node.js installation)

## Get started

Install the locked dependencies and launch the Angular development server:

```bash
npm ci
npm start
```

Open [http://localhost:4200](http://localhost:4200). The development server
proxies `/api` requests to `http://localhost:4000`; the contact form's server
endpoint is available when the local SSR server is running as described below.

## Contact enquiry setup

The Express SSR server provides `POST /api/contact` and sends validated
enquiries through EmailJS. For local contact-form delivery:

1. Copy `.env.example` to `.env`.
2. Set `EMAILJS_SERVICE_ID`, `EMAILJS_TEMPLATE_ID`, `EMAILJS_PUBLIC_KEY`, and
   `EMAILJS_PRIVATE_KEY` using the authorized EmailJS account.
3. Optionally set `CONTACT_RECIPIENT_EMAIL` to override the recipient configured
   by the server.
4. In one terminal, build the development SSR output and run the local server:

   ```bash
   npm run build -- --configuration development
   npm run serve:ssr:local
   ```

5. In another terminal, run `npm start` and open
   [http://localhost:4200](http://localhost:4200).

The local SSR server listens on port `4000` by default. Set `PORT` to change it.
The Angular dev-server proxy target is configured in `proxy.conf.json`.

The EmailJS template should use `{{to_email}}` for **To Email** and
`{{reply_to}}` for **Reply To**. Available template parameters include
`{{from_name}}`, `{{from_email}}`, `{{phone}}`, `{{company}}`, `{{subject}}`,
`{{message}}`, `{{message_html}}`, and `{{submitted_at}}`.

Keep `.env` and all private keys out of source control. For production, provide
the same server-side variables through the hosting provider's environment
configuration; never put the private key in browser code.

## Routes

| Path | Page |
| --- | --- |
| `/` and `/home` | Home |
| `/products` | Product catalogue, filters, and sorting |
| `/product/:id` | Product details |
| `/about` | About AMPAL |
| `/why-choose-us` | AMPAL advantages and core values |
| `/contactus` | Contact details and enquiry form |
| `/blog` | AMPAL Journal |
| `/blog/:slug` | Journal article |
| `/addproduct` | Product administration form; marked `noindex` |

The quality-report component and service are still in the source tree, but their
route is currently disabled in `src/app/app-routing.module.ts`.

## Useful commands

| Command | Purpose |
| --- | --- |
| `npm start` | Run the Angular development server |
| `npm run build` | Create the production browser and SSR build in `dist/ampal-web` |
| `npm run build -- --configuration development` | Create a development build |
| `npm run watch` | Rebuild the development application when files change |
| `npm test` | Run unit tests with Karma |
| `npm run serve:ssr:Ampal-web` | Serve the built SSR application |
| `npm run serve:ssr:local` | Serve the built SSR application while loading `.env` |

## Project layout

- `src/app/` — Angular pages, shared components, services, and routing.
- `src/assets/` — Images, product media, favicon assets, `robots.txt`, and
  `sitemap.xml` copied into the browser build.
- `src/styles.scss` — Global styles and shared page styles.
- `server.ts` — Express SSR server and contact-enquiry API.
- `seo/` — SEO metadata, schema examples, and deployment checklists.

The public robots and sitemap files are copied to the build root by
`angular.json`. SEO notes and supplemental source files are documented in
[`seo/README.md`](./seo/README.md).

## Build and deployment

Run `npm run build` for a production build. The Angular application build
contains browser and server output under `dist/ampal-web`. Configure EmailJS
server environment variables on the host and start the built server with
`npm run serve:ssr:Ampal-web` (or the hosting platform's equivalent). The
server uses `PORT` when provided and otherwise listens on port `4000`.
