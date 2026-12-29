import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { Inject, Injectable, PLATFORM_ID } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { Renderer2, RendererFactory2 } from '@angular/core';

export interface SeoPageConfig {
  title: string;
  description: string;
  url: string;
  image?: string;
  type?: 'website' | 'article' | 'product';
}

export interface BreadcrumbItem {
  name: string;
  url: string;
}

@Injectable({
  providedIn: 'root'
})
export class SeoService {
  private readonly siteUrl = 'https://ampalindia.com';
  private readonly defaultImage = `${this.siteUrl}/assets/images/ampal-cold-solutions-logo.png`;
  private readonly renderer: Renderer2;

  constructor(
    private title: Title,
    private meta: Meta,
    @Inject(DOCUMENT) private document: Document,
    @Inject(PLATFORM_ID) private platformId: object,
    rendererFactory: RendererFactory2
  ) {
    this.renderer = rendererFactory.createRenderer(null, null);
  }

  setPage(config: SeoPageConfig): void {
    const image = config.image
      ? (config.image.startsWith('http') ? config.image : `${this.siteUrl}/${config.image.replace(/^\/+/, '')}`)
      : this.defaultImage;
    const url = config.url.startsWith('http')
      ? config.url
      : `${this.siteUrl}${config.url.startsWith('/') ? config.url : `/${config.url}`}`;
    const type = config.type ?? 'website';

    this.title.setTitle(config.title);
    this.meta.updateTag({ name: 'description', content: config.description });
    this.meta.updateTag({ name: 'robots', content: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1' });
    this.meta.updateTag({ name: 'twitter:card', content: 'summary_large_image' });
    this.meta.updateTag({ name: 'twitter:title', content: config.title });
    this.meta.updateTag({ name: 'twitter:description', content: config.description });
    this.meta.updateTag({ name: 'twitter:image', content: image });
    this.meta.updateTag({ property: 'og:locale', content: 'en_IN' });
    this.meta.updateTag({ property: 'og:site_name', content: 'AMPAL India' });
    this.meta.updateTag({ property: 'og:title', content: config.title });
    this.meta.updateTag({ property: 'og:description', content: config.description });
    this.meta.updateTag({ property: 'og:url', content: url });
    this.meta.updateTag({ property: 'og:type', content: type });
    this.meta.updateTag({ property: 'og:image', content: image });

    this.setCanonical(url);
  }

  setNoIndex(title = 'AMPAL Administration', description = 'Administrative page'): void {
    this.title.setTitle(title);
    this.meta.updateTag({ name: 'description', content: description });
    this.meta.updateTag({ name: 'robots', content: 'noindex, nofollow' });
  }

  setBreadcrumb(items: BreadcrumbItem[]): void {
    this.setJsonLd('data-seo-breadcrumb', {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: items.map((item, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: item.name,
        item: item.url.startsWith('http') ? item.url : `${this.siteUrl}${item.url}`
      }))
    });
  }

  setFaqSchema(faqs: ReadonlyArray<{ question: string; answer: string }>): void {
    this.setJsonLd('data-seo-faq', {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faqs.map(faq => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: faq.answer
        }
      }))
    });
  }

  removeFaqSchema(): void {
    this.removeJsonLd('data-seo-faq');
  }

  setOrganizationSchema(): void {
    this.setJsonLd('data-seo-organization', {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      '@id': `${this.siteUrl}/#organization`,
      name: 'AMPAL Freeze Products LLP',
      alternateName: 'AMPAL India',
      url: this.siteUrl,
      logo: `${this.siteUrl}/assets/images/ampal-cold-solutions-logo.png`,
      image: `${this.siteUrl}/assets/images/ampal-cold-solutions-logo.png`,
      email: 'sk@ampalindia.com',
      telephone: '+91-7200015145',
      address: {
        '@type': 'PostalAddress',
        streetAddress: 'VXWF+98C, Madukkarai, Seerapalayam',
        addressLocality: 'Coimbatore',
        addressRegion: 'Tamil Nadu',
        postalCode: '641032',
        addressCountry: 'IN'
      }
    });
  }

  setProductSchema(product: {
    id: string;
    name: string;
    category: string;
    capacity: string;
    price: number;
    imageUrl: string;
  }): void {
    const image = product.imageUrl.startsWith('http')
      ? product.imageUrl
      : `${this.siteUrl}/${product.imageUrl.replace(/^\/+/, '')}`;
    const url = `${this.siteUrl}/product/${product.id}`;

    this.setJsonLd('data-seo-product', {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: `${product.name} ${product.category}`,
      description: `${product.name} is a ${product.capacity} commercial ${product.category.toLowerCase()} manufactured by AMPAL India.`,
      category: product.category,
      image,
      sku: product.name,
      brand: {
        '@type': 'Brand',
        name: 'AMPAL'
      },
      manufacturer: {
        '@type': 'Organization',
        name: 'AMPAL Freeze Products LLP',
        url: this.siteUrl
      },
      offers: {
        '@type': 'Offer',
        url,
        priceCurrency: 'INR',
        price: product.price,
        availability: 'https://schema.org/InStock',
        itemCondition: 'https://schema.org/NewCondition'
      }
    });
  }

  removeProductSchema(): void {
    this.removeJsonLd('data-seo-product');
  }

  private setCanonical(url: string): void {
    let canonical = this.document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = this.document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      this.document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', url);
  }

  private setJsonLd(attribute: string, data: object): void {
    if (!isPlatformBrowser(this.platformId)) {
      this.removeJsonLd(attribute);
    }
    let script = this.document.head.querySelector<HTMLScriptElement>(`script[${attribute}]`);
    if (!script) {
      script = this.document.createElement('script');
      script.setAttribute('type', 'application/ld+json');
      script.setAttribute(attribute, '');
      this.document.head.appendChild(script);
    }
    script.textContent = JSON.stringify(data);
  }

  private removeJsonLd(attribute: string): void {
    const script = this.document.head.querySelector(`script[${attribute}]`);
    if (script) this.document.head.removeChild(script);
  }
}
