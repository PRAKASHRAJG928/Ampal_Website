import { Component, ElementRef, ViewChild } from '@angular/core';
import type { SwiperContainer } from 'swiper/element';

@Component({
  selector: 'app-hero-slider',
  templateUrl: './hero-slider.component.html',
  styleUrl: './hero-slider.component.scss'
})
export class HeroSliderComponent {
  @ViewChild('heroSwiper', { static: true })
  private heroSwiper!: ElementRef<SwiperContainer>;

  readonly slideIndexes = [0, 1, 2, 3, 4];
  activeSlideIndex = 0;

  previousSlide(): void {
    this.heroSwiper.nativeElement.swiper.slidePrev();
  }

  nextSlide(): void {
    this.heroSwiper.nativeElement.swiper.slideNext();
  }

  goToSlide(index: number): void {
    this.heroSwiper.nativeElement.swiper.slideToLoop(index);
    this.activeSlideIndex = index;
  }

  updateActiveSlide(): void {
    this.activeSlideIndex = this.heroSwiper.nativeElement.swiper.realIndex;
  }
}
