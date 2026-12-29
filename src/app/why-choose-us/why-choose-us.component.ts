import { isPlatformBrowser } from '@angular/common';
import { AfterViewInit, Component, ElementRef, Inject, OnDestroy, PLATFORM_ID, ViewChild } from '@angular/core';

@Component({
  selector: 'app-why-choose-us',
  standalone: false,
  templateUrl: './why-choose-us.component.html',
})
export class WhyChooseUsComponent implements AfterViewInit, OnDestroy {
  @ViewChild('storyExperience') private storyExperience?: ElementRef<HTMLElement>;

  private storyMatchMedia?: { revert: () => void };
  private destroyed = false;

  constructor(@Inject(PLATFORM_ID) private platformId: object) {}

  ngAfterViewInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      void this.initializeStorytelling();
    }
  }

  scrollToAdvantage(index: number): void {
    const stages = this.storyExperience?.nativeElement.querySelectorAll<HTMLElement>('[data-story-step]');
    stages?.item(index)?.scrollIntoView({
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
      block: 'center'
    });
  }

  private async initializeStorytelling(): Promise<void> {
    const story = this.storyExperience?.nativeElement;
    if (!story) return;

    const [gsapModule, scrollTriggerModule] = await Promise.all([
      import('gsap'),
      import('gsap/ScrollTrigger')
    ]);
    if (this.destroyed) return;

    const gsap = gsapModule.gsap;
    const { ScrollTrigger } = scrollTriggerModule;
    gsap.registerPlugin(ScrollTrigger);

    const pinnedVisual = story.querySelector<HTMLElement>('[data-story-pin]');
    const stages = Array.from(story.querySelectorAll<HTMLElement>('[data-story-step]'));
    const visuals = Array.from(story.querySelectorAll<HTMLElement>('[data-story-visual]'));
    const timelineSteps = Array.from(story.querySelectorAll<HTMLButtonElement>('[data-story-jump]'));
    const progress = story.querySelector<HTMLElement>('[data-story-progress]');
    const currentStage = story.querySelector<HTMLElement>('[data-story-current]');

    if (!pinnedVisual || !progress || !currentStage || stages.length !== 4 || visuals.length !== 4 || timelineSteps.length !== 4) {
      throw new Error('The AMPAL advantage story is missing required stage elements.');
    }

    const matchMedia = gsap.matchMedia(story);
    matchMedia.add('(min-width: 992px) and (prefers-reduced-motion: no-preference)', () => {
      story.classList.add('is-story-enhanced');
      let activeIndex = -1;

      const activateStage = (index: number, animate = true): void => {
        const previous = activeIndex;
        activeIndex = index;
        stages.forEach((stage, stageIndex) => stage.classList.toggle('is-active', stageIndex === index));
        timelineSteps.forEach((step, stepIndex) => {
          step.classList.toggle('is-active', stepIndex === index);
          if (stepIndex === index) step.setAttribute('aria-current', 'step');
          else step.removeAttribute('aria-current');
        });
        currentStage.textContent = `${String(index + 1).padStart(2, '0')} / 04`;
        gsap.to(progress, { scaleX: index / (stages.length - 1), duration: animate ? 0.55 : 0, ease: 'power2.out', overwrite: true });
        if (previous === index) return;

        visuals.forEach((visual, visualIndex) => visual.setAttribute('aria-hidden', visualIndex === index ? 'false' : 'true'));
        if (!animate || previous < 0) {
          gsap.set(visuals, { autoAlpha: 0, scale: 1.035 });
          gsap.set(visuals[index], { autoAlpha: 1, scale: 1 });
          return;
        }
        gsap.to(visuals[previous], { autoAlpha: 0, scale: 0.985, duration: 0.38, ease: 'power2.inOut', overwrite: true });
        gsap.fromTo(visuals[index], { autoAlpha: 0, scale: 1.045 }, { autoAlpha: 1, scale: 1, duration: 0.68, ease: 'power2.out', overwrite: true });
      };

      activateStage(0, false);
      ScrollTrigger.create({
        trigger: story,
        pin: pinnedVisual,
        start: 'top top+=180',
        end: 'bottom bottom',
        pinSpacing: false,
        anticipatePin: 1,
        invalidateOnRefresh: true
      });
      stages.forEach((stage, index) => {
        ScrollTrigger.create({
          trigger: stage,
          start: 'top 58%',
          end: 'bottom 42%',
          onEnter: () => activateStage(index),
          onEnterBack: () => activateStage(index)
        });
      });
      return () => story.classList.remove('is-story-enhanced');
    });

    this.storyMatchMedia = matchMedia;
  }

  ngOnDestroy(): void {
    this.destroyed = true;
    this.storyMatchMedia?.revert();
  }
}
