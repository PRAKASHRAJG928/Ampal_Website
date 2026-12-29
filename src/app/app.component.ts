import { Component, Inject, PLATFORM_ID, AfterViewInit, OnDestroy, OnInit } from '@angular/core';
import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { NavigationEnd, Router } from '@angular/router';
import { Subscription, filter } from 'rxjs';
import { SeoService } from './services/seo.service';
import { HOME_FAQS } from './home/home-faqs';

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']  // ✅ Fixed typo: should be `styleUrls` (not `styleUrl`)
})
export class AppComponent implements AfterViewInit, OnInit, OnDestroy {
  title = 'Ampal-web';
  private routeSubscription?: Subscription;
  private scrollRevealObserver?: IntersectionObserver;
  private scrollRevealFrame?: number;

  constructor(
    @Inject(PLATFORM_ID) private platformId: Object,
    @Inject(DOCUMENT) private document: Document,
    private router: Router,
    private seo: SeoService
  ) {}

  ngOnInit(): void {
    this.initializeOptionalAnalytics();
    this.seo.setOrganizationSchema();
    this.updateRouteSeo(this.router.url);
    this.routeSubscription = this.router.events
      .pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd))
      .subscribe(event => {
        this.updateRouteSeo(event.urlAfterRedirects);
        this.scheduleScrollReveal();
      });
  }

  ngOnDestroy(): void {
    this.routeSubscription?.unsubscribe();
    this.scrollRevealObserver?.disconnect();
    if (this.scrollRevealFrame !== undefined) {
      cancelAnimationFrame(this.scrollRevealFrame);
    }
  }

  async ngAfterViewInit(): Promise<void> {
    if (isPlatformBrowser(this.platformId)) {
      this.scheduleScrollReveal();
      // Load Bootstrap JS dynamically only in the browser (client-side)
      await import('bootstrap');
    }
  }

  private scheduleScrollReveal(): void {
    if (!isPlatformBrowser(this.platformId)) return;

    if (this.scrollRevealFrame !== undefined) {
      cancelAnimationFrame(this.scrollRevealFrame);
    }
    this.scrollRevealFrame = requestAnimationFrame(() => {
      this.scrollRevealFrame = undefined;
      this.initializeScrollReveal();
    });
  }

  private initializeScrollReveal(): void {
    this.scrollRevealObserver?.disconnect();
    this.scrollRevealObserver = undefined;

    if (
      !('IntersectionObserver' in window) ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const outlet = this.document.querySelector('router-outlet');
    const pageRoot = outlet?.nextElementSibling as HTMLElement | null;
    if (!pageRoot) return;

    const candidates = Array.from(
      pageRoot.querySelectorAll<HTMLElement>('main, section, .why-core-values')
    );
    const targets = candidates.filter((element) => {
      if (element.closest('[data-reveal]')) return false;
      if (element.matches('.why-core-values')) return true;
      if (element.tagName === 'MAIN') return !element.querySelector('section');
      if (element.matches('.why-choose-section')) return false;
      return !element.parentElement?.closest('section');
    });

    if (!candidates.length) {
      targets.push(pageRoot);
    }

    this.scrollRevealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;

          entry.target.classList.add('is-scroll-visible');
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.01, rootMargin: '0px 0px -5% 0px' }
    );

    targets.forEach((target) => {
      target.setAttribute('data-scroll-reveal', '');
      target.classList.remove('is-scroll-visible');
      this.scrollRevealObserver?.observe(target);
    });
  }

  private initializeOptionalAnalytics(): void {
    if (!isPlatformBrowser(this.platformId)) return;

    const measurementId = this.document
      .querySelector<HTMLMetaElement>('meta[name="ga4-measurement-id"]')
      ?.content.trim();
    if (!measurementId) return;

    window.dataLayer = window.dataLayer ?? [];
    window.gtag = window.gtag ?? ((...args: unknown[]) => window.dataLayer?.push(args));
    window.gtag('js', new Date());
    window.gtag('config', measurementId);

    const script = this.document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
    this.document.head.appendChild(script);
  }

  private updateRouteSeo(url: string): void {
    const path = url.split('?')[0].replace(/\/+$/, '') || '/';
    const isHomePage = path === '/' || path === '/home';

    if (!isHomePage) {
      this.seo.removeFaqSchema();
    }

    if (path === '/addproduct') {
      this.seo.setNoIndex('AMPAL Administration');
      return;
    }

    if (path === '/' || path === '/home') {
      this.seo.setPage({
        title: 'Deep Freezer Manufacturer in India | AMPAL',
        description: 'AMPAL manufactures commercial deep freezers in India, including glass top and hard top freezers for retail, food service and commercial storage.',
        url: '/',
        type: 'website'
      });
      this.seo.setBreadcrumb([{ name: 'Home', url: '/' }]);
      this.seo.setFaqSchema(HOME_FAQS);
      return;
    }

    if (path === '/products') {
      this.seo.setPage({
        title: 'Commercial Deep Freezers | Glass Top & Hard Top | AMPAL',
        description: 'Explore AMPAL commercial deep freezers, glass top freezers and hard top freezers manufactured for shops, restaurants and storage operations.',
        url: '/products',
        type: 'website'
      });
      this.seo.setBreadcrumb([
        { name: 'Home', url: '/' },
        { name: 'Commercial Freezers', url: '/products' }
      ]);
      return;
    }

    if (path === '/about') {
      this.seo.setPage({
        title: 'About AMPAL | Deep Freezer Manufacturer in India',
        description: 'Learn about AMPAL Freeze Products LLP, a commercial freezer manufacturing company supplying glass top and hard top deep freezers across India.',
        url: '/about',
        type: 'website'
      });
      this.seo.setBreadcrumb([
        { name: 'Home', url: '/' },
        { name: 'About AMPAL', url: '/about' }
      ]);
      return;
    }

    if (path === '/contactus') {
      this.seo.setPage({
        title: 'Contact AMPAL | Commercial Freezer Enquiries',
        description: 'Contact AMPAL for commercial deep freezer, glass top freezer and hard top freezer enquiries in Tamil Nadu and across India.',
        url: '/contactus',
        type: 'website'
      });
      this.seo.setBreadcrumb([
        { name: 'Home', url: '/' },
        { name: 'Contact AMPAL', url: '/contactus' }
      ]);
      return;
    }

    if (path === '/blog') {
      this.seo.setPage({
        title: 'AMPAL Journal | Commercial Freezer Guides',
        description: 'Practical buying guides, freezer care advice and commercial refrigeration insights from AMPAL India.',
        url: '/blog',
        type: 'website'
      });
      this.seo.setBreadcrumb([
        { name: 'Home', url: '/' },
        { name: 'AMPAL Journal', url: '/blog' }
      ]);
      return;
    }

    if (path.startsWith('/blog/')) {
      return;
    }

    if (path.startsWith('/product/')) {
      this.seo.setPage({
        title: 'Commercial Deep Freezer | AMPAL India',
        description: 'View the AMPAL commercial deep freezer range, product specifications and capacity options.',
        url: path,
        type: 'product'
      });
      this.seo.setBreadcrumb([
        { name: 'Home', url: '/' },
        { name: 'Commercial Freezers', url: '/products' },
        { name: 'Product', url: path }
      ]);
    }
  }
}
