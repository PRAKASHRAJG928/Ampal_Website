import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { ProductService } from '../services/product.service';
import { Title, Meta } from '@angular/platform-browser';
import { SeoService } from '../services/seo.service';

@Component({
  selector: 'app-product-detail',
  templateUrl: './product-detail.component.html',
  styleUrls: ['./product-detail.component.scss']
})
export class ProductDetailComponent implements OnInit {
  product: any;
  selectedImage: string | null = null;
  showAvailabilityCard = false;
  isProcessing: boolean = false; 

  orderRequest = {
    name: '',
    email: '',
    phone: '',
    street: '',
    city: '',
    state: '',
    pincode: '',
    productId: '',
    productName: '',
    productAmount: 0,
    quantity: 1
  };

  constructor(
    private route: ActivatedRoute,private productService: ProductService,
    private http: HttpClient,
    private title: Title, private meta: Meta,
    private seo: SeoService
  ) {
  }

 ngOnInit(): void {
   
  const productId = this.route.snapshot.paramMap.get('id');
  this.productService.getProductById(productId!).subscribe((product) => {
    if (product) {
      this.product = {
        ...product,
        mainImages: product.mainImageUrls || [],
        sideImages: product.sideImageUrls || [],
        otherImages: product.otherImageUrls || []
      };
      this.title.setTitle(`${product.name} | Ampal India-Commercial Deep Freezer`);
      this.meta.updateTag({ name: 'description', content: `Buy ${product.name} deep freezer from Ampal India. ${product.capacity} capacity. Best price in India.` });
      this.seo.setPage({
        title: `${product.name} ${product.category} ${product.capacity} | AMPAL India`,
        description: `Explore the AMPAL ${product.name} ${product.category.toLowerCase()} with ${product.capacity} capacity. Suitable for commercial refrigeration and storage applications.`,
        url: `/product/${product.id}`,
        image: product.imageUrl,
        type: 'product'
      });
      this.seo.setBreadcrumb([
        { name: 'Home', url: '/' },
        { name: 'Commercial Freezers', url: '/products' },
        { name: product.category, url: '/products' },
        { name: product.name, url: `/product/${product.id}` }
      ]);
      this.seo.setProductSchema(product);


      this.orderRequest.productId = product.id;
      this.orderRequest.productName = product.name;
      this.orderRequest.productAmount = product.price;

      const allImages = this.allProductImages;
      this.selectedImage = allImages.length > 0 ? allImages[0] : this.product.imageUrl;
    } else {
      this.seo.removeProductSchema();
      console.error('Product not found');
    }
  });
}

  get allProductImages(): string[] {
    if (!this.product) return [];

    const images = [
      ...(this.product.mainImages || []),
      ...(this.product.sideImages || []),
      ...(this.product.otherImages || [])
    ];

    if (this.product.imageUrl && !images.includes(this.product.imageUrl)) {
      images.unshift(this.product.imageUrl);
    }

    return images;
  }

  get availabilityWhatsAppUrl(): string {
    const productName = this.product?.name || 'this product';
    const message = `Hello AMPAL, I would like to check the availability of ${productName}.`;
    return `https://wa.me/917200015145?text=${encodeURIComponent(message)}`;
  }

  getDiscountPercentage(): number {
    if (!this.product || !this.product.discountActive || this.product.mrp <= 0) return 0;
    return Math.round(((this.product.mrp - this.product.price) / this.product.mrp) * 100);
  }

  
}
