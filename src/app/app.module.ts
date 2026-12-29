import { NgModule, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { BrowserModule, provideClientHydration } from '@angular/platform-browser';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { NgxImageZoomModule } from 'ngx-image-zoom';
import { NgChartsModule } from 'ng2-charts';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { HeaderComponent } from './header/header.component';
import { HeroSliderComponent } from './hero-slider/hero-slider.component';
import { HomeComponent } from './home/home.component';
import { OurProductsComponent } from './our-products/our-products.component';
import { AboutusComponent } from './aboutus/aboutus.component';
import { ProductFormComponent } from './product-form/product-form.component';
import { provideHttpClient, withFetch } from '@angular/common/http';
import { ProductDetailComponent } from './product-detail/product-detail.component';
import { AllProductsComponent } from './all-products/all-products.component';
import { QualityReportComponent } from './quality-report/quality-report.component';
import { AboutuspageComponent } from './aboutuspage/aboutuspage.component';
import { FooterComponent } from './footer/footer.component';
import { ContactusComponent } from './contactus/contactus.component';
import { BlogComponent } from './blog/blog.component';
import { WhyChooseUsComponent } from './why-choose-us/why-choose-us.component';




@NgModule({
  declarations: [
    AppComponent,
    HeaderComponent,
    HeroSliderComponent,
    HomeComponent,
    OurProductsComponent,
    AboutusComponent,
    ProductFormComponent,
    ProductDetailComponent,
    AllProductsComponent,
    QualityReportComponent,
    AboutuspageComponent,
    FooterComponent,
    ContactusComponent,
    BlogComponent,
    WhyChooseUsComponent
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    ReactiveFormsModule,
    NgxImageZoomModule,
    NgChartsModule,
    FormsModule 
  ],
  providers: [
    provideHttpClient(withFetch()),
    provideClientHydration()
  ],
  bootstrap: [AppComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class AppModule { }
