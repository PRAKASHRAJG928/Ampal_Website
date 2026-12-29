import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ProductService {

  private products = [
    {
      id: '1',
      name: 'GT-150-D2',
      type: 'Deep Freezer',
      category: 'Glass Top Freezer',
      capacity: '150L',
      imageUrl: 'assets/images/150/150ltr_cc.png',
      price: 14500,
      mrp: 17000,
      discountActive: true,
      mainImageUrls: ['assets/images/150/150 sv_c.png'],
      sideImageUrls: ['assets/images/150/150 tv_c.png'],
      otherImageUrls: ['assets/images/150/150whl_c.png']
    },
    {
      id: '2',
      name: 'GTF-300-ACD',
      type: 'Deep Freezer',
      category: 'Glass Top Freezer',
      capacity: '300L',
      imageUrl: 'assets/images/300/300ltr_cc.png',
      price: 17500,
      mrp: 20000,
      discountActive: true,
      mainImageUrls: ['assets/images/300/300 sv_c.png'],
      sideImageUrls: ['assets/images/300/300tv_c.png'],
      otherImageUrls: ['assets/images/300/300whl_c.png']
    },
    {
      id: '3',
      name: 'GTF-400-ACD',
      type: 'Deep Freezer',
      category: 'Glass Top Freezer',
      capacity: '400L',
      imageUrl: 'assets/images/400/400ltr_cc.png',
      price: 21500,
      mrp: 23000,
      discountActive: true,
      mainImageUrls: ['assets/images/400/400 sv_c.png'],
      sideImageUrls: ['assets/images/400/400 tv_c.png'],
      otherImageUrls: ['assets/images/400/400whl_c.png']
    },
     {
      id: '4',
      name: 'HT-300-D2',
      type: 'Deep Freezer',
      category: 'Hard Top Freezer',
      capacity: '300L',
      imageUrl: 'assets/images/compact-ampal-double-lid-chest-freezer.png',
      price: 21500,
      mrp: 23000,
      discountActive: true,
      mainImageUrls: ['assets/images/compact-ampal-double-lid-chest-freezer.png'],
      sideImageUrls: [
        'assets/images/ample-chest-freezer-on-blue-background.png',
        'assets/images/white-chest-freezer-on-blue-backdrop.png',
        'assets/images/white-cabinet-swivel-caster-wheel.png'
      ],
      otherImageUrls: []
    },
      {
      id: '5',
      name: 'HT-500-D2',
      type: 'Deep Freezer',
      category: 'Hard Top Freezer',
      capacity: '500L',
      imageUrl: 'assets/images/ampal-commercial-chest-freezer-on-blue-main.png',
      price: 21500,
      mrp: 23000,
      discountActive: true,
      mainImageUrls: ['assets/images/ampal-commercial-chest-freezer-on-blue-main.png'],
      sideImageUrls: [
        'assets/images/ample-chest-freezer-on-blue-background.png',
        'assets/images/white-chest-freezer-on-blue-backdrop.png',
        'assets/images/white-cabinet-swivel-caster-wheel.png',
      ],
      otherImageUrls: []
    },
      {
      id: '6',
      name: 'GT-F-300-D2',
      type: 'Deep Freezer',
      category: 'Glass Top Freezer',
      capacity: '300L',
      imageUrl: 'assets/images/300fgt/300fgt.png',
      price: 21500,
      mrp: 23000,
      discountActive: true,
      mainImageUrls: ['assets/images/300fgt/300rsv.png'],
      sideImageUrls: ['assets/images/300fgt/300ftv.png'],
      otherImageUrls: ['assets/images/300fgt/300wv.png']
    },
     {
      id: '7',
      name: 'GT-F-500-D2',
      type: 'Deep Freezer',
      category: 'Glass Top Freezer',
      capacity: '500L',
      imageUrl: 'assets/images/500fgt/500fgt.png',
      price: 21500,
      mrp: 23000,
      discountActive: true,
      mainImageUrls: ['assets/images/500fgt/500rsv.png'],
      sideImageUrls: ['assets/images/500fgt/500ftv.png'],
      otherImageUrls: ['assets/images/500fgt/500wv.png']
    }
  ];

  constructor() {}

  /**
   * Get all products (used in product listing and filtering)
   */
  getAllProducts(): Observable<any[]> {
    return of(this.products);
  }

  /**
   * Get product by ID (used in product detail page)
   */
  getProductById(id: string): Observable<any | undefined> {
    const product = this.products.find(p => p.id === id);
    return of(product);
  }
}
