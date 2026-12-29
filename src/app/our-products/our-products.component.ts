import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-our-products',
  templateUrl: './our-products.component.html',
  styleUrls: ['./our-products.component.scss'] // ✅ corrected `styleUrl` to `styleUrls`
})
export class OurProductsComponent implements OnInit {

  products: any[] = [];
  productId: string | null = null;

  constructor(private route: ActivatedRoute) {}

  ngOnInit(): void {
    // Mock data instead of API call
    this.products = [
      {
        id: '1',
        name: 'GT-150-D2',
        category: 'Glass Top Freezer',
        capacity: '150L',
        imageUrl: 'assets/images/150/150ltr_cc.png',
        description: 'Compact 150L glass-top display freezer ideal for retail counters and cafés.'
      },
      {
        id: '2',
        name: 'GTF-300-ACD',
        category: 'Glass Top Freezer',
        capacity: '300L',
        imageUrl: 'assets/images/300/300ltr_cc.png',
        description: 'Curved glass-top 300L freezer built for clear product visibility and steady cooling.'
      },
      {
        id: '3',
        name: 'GTF-400-ACD',
        category: 'Glass Top Freezer',
        capacity: '400L',
        imageUrl: 'assets/images/400/400ltr_cc.png',
        description: 'Curved glass-top 400L freezer engineered for high-traffic retail displays.'
      },
      {
        id: '4',
        name: 'HT-300-D2',
        category: 'Hard Top Freezer',
        capacity: '300L',
        imageUrl: 'assets/images/compact-ampal-double-lid-chest-freezer.png',
        description: 'Heavy-duty 300L double-lid chest freezer for reliable back-of-house storage.'
      },
      {
        id: '5',
        name: 'HT-500-D2',
        category: 'Hard Top Freezer',
        capacity: '500L',
        imageUrl: 'assets/images/ampal-commercial-chest-freezer-on-blue.png',
        description: 'High-capacity 500L hard-top freezer built for bulk commercial food storage.'
      },
      {
        id: '6',
        name: 'GT-F-300-D2',
        category: 'Glass Top Freezer',
        capacity: '300L',
        imageUrl: 'assets/images/300fgt/300fgt.png',
        description: 'Flat glass-top 300L chest freezer combining clear display with compact footprint.'
      },
      {
        id: '7',
        name: 'GT-F-500-D2',
        category: 'Glass Top Freezer',
        capacity: '500L',
        imageUrl: 'assets/images/500fgt/500fgt.png',
        description: 'Large 500L flat glass-top freezer designed for supermarkets and distributors.'
      }
    ];

    this.productId = this.route.snapshot.paramMap.get('id');
    console.log('Product ID:', this.productId);
  }
}


  
/*
  products = [
    {
      title: 'GT-200D1',
      image: 'assets/images/sgt.png',
      link: '#'
    },
    {
      title: 'GT-300D1',
      image: 'assets/images/sgt.png',
      link: '#'
    },
    {
      title: 'GT-300D2',
      image: 'assets/images/sgt.png',
      link: '#'
    },
    {
      title: 'GT-400D2',
      image: 'assets/images/sgt.png',
      link: '#'
    },
    {
      title: 'GT-500D2',
      image: 'assets/images/sgt.png',
      link: '#'
    },
    {
      title: 'HT-300D2',
      image: 'assets/images/dht.png',
      link: '#'
    }
  ]; */


