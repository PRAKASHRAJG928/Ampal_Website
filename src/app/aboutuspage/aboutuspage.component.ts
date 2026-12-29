import {
  AfterViewInit,
  Component,
  ElementRef,
  Inject,
  OnDestroy,
  OnInit,
  PLATFORM_ID,
  ViewChild
} from '@angular/core';
import { Title, Meta } from '@angular/platform-browser';
import { isPlatformBrowser } from '@angular/common';

@Component({
  selector: 'app-aboutuspage',
  templateUrl: './aboutuspage.component.html',
  styleUrl: './aboutuspage.component.scss'
})
export class AboutuspageComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('aboutPage', { static: true }) private page!: ElementRef<HTMLElement>;

  private revealObserver?: IntersectionObserver;

  constructor(
    private title: Title,
    private meta: Meta,
    @Inject(PLATFORM_ID) private platformId: object
  ) {}

  ngOnInit(): void {
    this.title.setTitle('About AMPAL | Commercial Deep Freezer Manufacturer in India');
    this.meta.updateTag({
      name: 'description',
      content: 'Meet AMPAL, a Commercial Deep Freezer Manufacturer in India and Tamil Nadu. Explore our Hard Top and Glass Top Freezers for retail, food service, and more.'
    });
  }

  ngAfterViewInit(): void {
    if (
      !isPlatformBrowser(this.platformId) ||
      !('IntersectionObserver' in window) ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const revealTargets = this.page.nativeElement.querySelectorAll<HTMLElement>('[data-reveal]');
    if (!revealTargets.length) {
      return;
    }

    this.page.nativeElement.classList.add('about-page--motion-ready');
    this.revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const target = entry.target;
            const finishReveal: EventListener = (event) => {
              if (event.target !== target) {
                return;
              }

              target.removeAttribute('data-reveal');
              target.classList.remove('is-visible');
              target.removeEventListener('animationend', finishReveal);
            };

            target.addEventListener('animationend', finishReveal);
            target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      {
        rootMargin: '0px 0px -4% 0px',
        threshold: 0.05
      }
    );

    revealTargets.forEach((target) => this.revealObserver?.observe(target));
  }

  ngOnDestroy(): void {
    this.revealObserver?.disconnect();
  }
}
