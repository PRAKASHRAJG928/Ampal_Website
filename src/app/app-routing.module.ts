import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { HomeComponent } from './home/home.component';
import { ProductFormComponent } from './product-form/product-form.component';
import { ProductDetailComponent } from './product-detail/product-detail.component';
import { AllProductsComponent } from './all-products/all-products.component';
import { QualityReportComponent } from './quality-report/quality-report.component';
import { AboutuspageComponent } from './aboutuspage/aboutuspage.component';
import { ContactusComponent } from './contactus/contactus.component';
import { BlogComponent } from './blog/blog.component';
import { WhyChooseUsComponent } from './why-choose-us/why-choose-us.component';

const routes: Routes = [
  { path: '', component: HomeComponent },      
  { path: 'home', component: HomeComponent }, 
  { path: 'addproduct', component: ProductFormComponent },
  { path: 'product/:id', component: ProductDetailComponent },
   { path: 'products', component: AllProductsComponent },
  //  { path: 'quality-report/:serialNumber', component: QualityReportComponent },
      { path: 'about', component: AboutuspageComponent },
       { path: 'contactus', component: ContactusComponent },
      { path: 'blog', component: BlogComponent },
      { path: 'blog/:slug', component: BlogComponent },
      { path: 'why-choose-us', component: WhyChooseUsComponent },
];

@NgModule({
  imports: [
    RouterModule.forRoot(routes, {
      scrollPositionRestoration: 'enabled', // 👈 ensures scroll top on route change
      anchorScrolling: 'enabled',           // optional: enables scroll to fragment (#id)
    })
  ],
  exports: [RouterModule]
})
export class AppRoutingModule { }
