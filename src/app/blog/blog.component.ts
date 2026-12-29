import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { Component, HostListener, Inject, OnDestroy, OnInit, PLATFORM_ID, Renderer2 } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Meta, Title } from '@angular/platform-browser';
import { Subscription } from 'rxjs';
import { BLOG_CATEGORIES, BLOG_POSTS, BlogPost } from './blog.data';
import { SeoService } from '../services/seo.service';

interface TableOfContentsItem {
  id: string;
  title: string;
  level: number;
}

interface SeoMetaSnapshot {
  title: string;
  tags: Array<{
    attribute: 'name' | 'property';
    key: string;
    content: string | null;
  }>;
}

@Component({
  selector: 'app-blog',
  templateUrl: './blog.component.html',
  styleUrl: './blog.component.scss'
})
export class BlogComponent implements OnInit, OnDestroy {
  readonly categories = ['All', ...BLOG_CATEGORIES];
  readonly posts = BLOG_POSTS;
  selectedCategory = 'All';
  searchTerm = '';
  currentPage = 1;
  readonly pageSize = 6;
  post: BlogPost | null = null;
  postNotFound = false;
  copyStatus = '';
  readingProgress = 0;
  private routeSubscription?: Subscription;
  private originalSeo: SeoMetaSnapshot | null = null;

  constructor(
    private title: Title,
    private meta: Meta,
    private route: ActivatedRoute,
    private renderer: Renderer2,
    @Inject(DOCUMENT) private document: Document,
    @Inject(PLATFORM_ID) private platformId: object,
    private seo: SeoService
  ) {}

  ngOnInit(): void {
    this.originalSeo = {
      title: this.title.getTitle(),
      tags: [
        this.captureMeta('name', 'description'),
        this.captureMeta('property', 'og:title'),
        this.captureMeta('property', 'og:description'),
        this.captureMeta('property', 'og:url'),
        this.captureMeta('property', 'og:type'),
        this.captureMeta('property', 'og:image')
      ]
    };
    this.routeSubscription = this.route.paramMap.subscribe(params => {
      const slug = params.get('slug');
      this.post = slug ? BLOG_POSTS.find(item => item.slug === slug) ?? null : null;
      this.postNotFound = Boolean(slug && !this.post);
      this.currentPage = 1;
      this.readingProgress = 0;
      this.updateMetadata();
    });
  }

  ngOnDestroy(): void {
    this.routeSubscription?.unsubscribe();
    if (!isPlatformBrowser(this.platformId)) return;
    this.removeArticleSchema();
    if (this.originalSeo) {
      this.title.setTitle(this.originalSeo.title);
      this.originalSeo.tags.forEach(tag => {
        if (tag.content === null) {
          this.meta.removeTag(`${tag.attribute}="${tag.key}"`);
        } else if (tag.attribute === 'name') {
          this.meta.updateTag({ name: tag.key, content: tag.content });
        } else {
          this.meta.updateTag({ property: tag.key, content: tag.content });
        }
      });
    }
  }

  get filteredPosts(): BlogPost[] {
    const query = this.searchTerm.trim().toLocaleLowerCase();
    return this.posts.filter(post => {
      const matchesCategory = this.selectedCategory === 'All' || post.category === this.selectedCategory;
      const searchableText = `${post.title} ${post.excerpt} ${post.category} ${post.tags.join(' ')}`.toLocaleLowerCase();
      return matchesCategory && (!query || searchableText.includes(query));
    });
  }

  get featuredPost(): BlogPost | null {
    return this.filteredPosts.find(post => post.featured) ?? null;
  }

  get gridPosts(): BlogPost[] {
    return this.filteredPosts.filter(post => post !== this.featuredPost);
  }

  get visiblePosts(): BlogPost[] {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.gridPosts.slice(start, start + this.pageSize);
  }

  get pageNumbers(): number[] {
    const pageCount = Math.max(1, Math.ceil(this.gridPosts.length / this.pageSize));
    return Array.from({ length: pageCount }, (_, index) => index + 1);
  }

  get tableOfContents(): TableOfContentsItem[] {
    if (!this.post) return [];
    const headings = this.post.content.matchAll(/<h([23])\s+id="([^"]+)">([\s\S]*?)<\/h[23]>/gi);
    return Array.from(headings, match => ({
      level: Number(match[1]),
      id: match[2],
      title: match[3].replace(/<[^>]*>/g, '').trim()
    }));
  }

  get relatedPosts(): BlogPost[] {
    return this.posts.filter(post => post.slug !== this.post?.slug).slice(0, 3);
  }

  get previousPost(): BlogPost | null {
    const index = this.posts.findIndex(post => post.slug === this.post?.slug);
    return index > 0 ? this.posts[index - 1] : null;
  }

  get nextPost(): BlogPost | null {
    const index = this.posts.findIndex(post => post.slug === this.post?.slug);
    return index >= 0 && index < this.posts.length - 1 ? this.posts[index + 1] : null;
  }

  selectCategory(category: string): void {
    this.selectedCategory = category;
    this.currentPage = 1;
  }

  setSearchTerm(event: Event): void {
    const input = event.target;
    if (!(input instanceof HTMLInputElement)) return;
    this.searchTerm = input.value;
    this.currentPage = 1;
  }

  clearFilters(): void {
    this.searchTerm = '';
    this.selectCategory('All');
  }

  setPage(page: number): void {
    if (page < 1 || page > this.pageNumbers.length) return;
    this.currentPage = page;
  }

  onImageError(event: Event): void {
    const image = event.target;
    if (image instanceof HTMLImageElement) image.hidden = true;
  }

  shareUrl(platform: 'whatsapp' | 'linkedin' | 'facebook'): string {
    const url = encodeURIComponent(`https://ampalindia.com/blog/${this.post?.slug ?? ''}`);
    const title = encodeURIComponent(this.post?.title ?? 'AMPAL Journal');
    if (platform === 'whatsapp') return `https://wa.me/?text=${title}%20${url}`;
    if (platform === 'linkedin') return `https://www.linkedin.com/sharing/share-offsite/?url=${url}`;
    return `https://www.facebook.com/sharer/sharer.php?u=${url}`;
  }

  async copyLink(): Promise<void> {
    if (!isPlatformBrowser(this.platformId) || !this.post) return;
    try {
      await navigator.clipboard.writeText(`https://ampalindia.com/blog/${this.post.slug}`);
      this.copyStatus = 'Link copied';
    } catch {
      this.copyStatus = 'Unable to copy link';
    }
  }

  @HostListener('window:scroll')
  updateReadingProgress(): void {
    if (!this.post || !isPlatformBrowser(this.platformId)) return;
    const scrollableHeight = this.document.documentElement.scrollHeight - window.innerHeight;
    this.readingProgress = scrollableHeight > 0
      ? Math.min(100, Math.max(0, (window.scrollY / scrollableHeight) * 100))
      : 0;
  }

  private updateMetadata(): void {
    const title = this.post ? `${this.post.title} | AMPAL Journal` : 'AMPAL Journal | Commercial Cooling Insights';
    const description = this.post?.excerpt ?? 'Practical buying guides, freezer care advice and food storage insights for businesses from AMPAL India.';
    const url = this.post
      ? `https://ampalindia.com/blog/${this.post.slug}`
      : 'https://ampalindia.com/blog';
    const image = this.post
      ? `https://ampalindia.com/${this.post.image}`
      : 'https://ampalindia.com/assets/images/ampal-cold-solutions-logo.png';

    this.seo.setPage({
      title,
      description,
      url,
      image,
      type: this.post ? 'article' : 'website'
    });
    this.seo.setBreadcrumb(this.post
      ? [
          { name: 'Home', url: '/' },
          { name: 'AMPAL Journal', url: '/blog' },
          { name: this.post.title, url: `/blog/${this.post.slug}` }
        ]
      : [
          { name: 'Home', url: '/' },
          { name: 'AMPAL Journal', url: '/blog' }
        ]);

    this.title.setTitle(title);
    this.meta.updateTag({ name: 'description', content: description });
    this.meta.updateTag({ property: 'og:title', content: title });
    this.meta.updateTag({ property: 'og:description', content: description });
    this.meta.updateTag({ property: 'og:url', content: url });
    this.meta.updateTag({ property: 'og:type', content: this.post ? 'article' : 'website' });
    this.meta.updateTag({ property: 'og:image', content: image });
    this.removeArticleSchema();

    if (this.post) {
      const schema = {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: this.post.title,
        description: this.post.excerpt,
        image,
        datePublished: this.post.dateIso,
        author: { '@type': 'Organization', name: this.post.author },
        publisher: { '@type': 'Organization', name: 'AMPAL India' },
        mainEntityOfPage: url
      };
      const script = this.renderer.createElement('script') as HTMLScriptElement;
      this.renderer.setAttribute(script, 'type', 'application/ld+json');
      this.renderer.setAttribute(script, 'data-blog-article-schema', '');
      this.renderer.appendChild(script, this.renderer.createText(JSON.stringify(schema)));
      this.renderer.appendChild(this.document.head, script);
    }
  }

  private removeArticleSchema(): void {
    const schema = this.document.head.querySelector('script[data-blog-article-schema]');
    if (schema) this.renderer.removeChild(this.document.head, schema);
  }

  private captureMeta(attribute: 'name' | 'property', key: string): SeoMetaSnapshot['tags'][number] {
    const selector = `${attribute}="${key}"`;
    return {
      attribute,
      key,
      content: this.meta.getTag(selector)?.content ?? null
    };
  }
}
