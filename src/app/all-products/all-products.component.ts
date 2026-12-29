import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ProductService } from '../services/product.service';
import { Title, Meta } from '@angular/platform-browser';

type ProductSortOption = 'featured' | 'name-asc' | 'capacity-asc' | 'capacity-desc';

@Component({
  selector: 'app-all-products',
  templateUrl: './all-products.component.html',
  styleUrls: ['./all-products.component.scss'],
})
export class AllProductsComponent implements OnInit {
  products: any[] = [];
  filteredProducts: any[] = [];

  categories: string[] = ['Glass Top Freezer', 'Hard Top Freezer'];
  selectedCategories: string[] = [];

  capacities: string[] = [];
  selectedCapacities: string[] = [];
  sortOption: ProductSortOption = 'featured';
  filterAnimationRevision = 0;

  constructor(
    private productService: ProductService,
    private route: ActivatedRoute,
    private router: Router,
    private title: Title, private meta: Meta
  ) {}

  ngOnInit(): void {
    this.title.setTitle('Deep Freezers | Glass Top & Hard Top Freezers - Ampal India');
    this.meta.updateTag({ name: 'description', content: 'Buy commercial deep freezers online. Explore Ampal India\'s Glass Top and Hard Top freezer range. Capacities from 150L to 500L. Pan-India delivery.' });

    this.productService.getAllProducts().subscribe((data: any[]) => {
      this.products = data;

      // Dynamically extract unique capacities from product data
      this.capacities = Array.from(new Set(data.map(p => p.capacity)))
        .sort((a, b) => Number.parseInt(a, 10) - Number.parseInt(b, 10));

      // Read query params for category pre-filter
      this.route.queryParams.subscribe((params) => {
        const category = params['category'];
        if (category && this.categories.includes(category)) {
          this.selectedCategories = [category];
        }

        this.applyFilters();
      });
    });
  }

  onCategoryFilterChange(category: string) {
    const index = this.selectedCategories.indexOf(category);
    if (index === -1) {
      this.selectedCategories.push(category);
    } else {
      this.selectedCategories.splice(index, 1);
    }
    this.applyFilters();
    this.syncCategoryQueryParam();
  }

  onCapacityFilterChange(capacity: string) {
    const index = this.selectedCapacities.indexOf(capacity);
    if (index === -1) {
      this.selectedCapacities.push(capacity);
    } else {
      this.selectedCapacities.splice(index, 1);
    }
    this.applyFilters();
  }

  removeCategoryFilter(category: string): void {
    this.selectedCategories = this.selectedCategories.filter(selected => selected !== category);
    this.applyFilters();
    this.syncCategoryQueryParam();
  }

  removeCapacityFilter(capacity: string): void {
    this.selectedCapacities = this.selectedCapacities.filter(selected => selected !== capacity);
    this.applyFilters();
  }

  clearAllFilters(): void {
    this.selectedCategories = [];
    this.selectedCapacities = [];
    this.applyFilters();
    this.syncCategoryQueryParam();
  }

  onSortChange(option: string): void {
    switch (option) {
      case 'featured':
      case 'name-asc':
      case 'capacity-asc':
      case 'capacity-desc':
        this.sortOption = option;
        this.filterAnimationRevision++;
        return;
      default:
        console.error('Unknown product sort option:', option);
    }
  }

  get sortedProducts(): any[] {
    const products = [...this.filteredProducts];
    switch (this.sortOption) {
      case 'name-asc':
        return products.sort((a, b) => a.name.localeCompare(b.name));
      case 'capacity-asc':
        return products.sort((a, b) => this.capacityInLiters(a) - this.capacityInLiters(b));
      case 'capacity-desc':
        return products.sort((a, b) => this.capacityInLiters(b) - this.capacityInLiters(a));
      default:
        return products;
    }
  }

  get hasActiveFilters(): boolean {
    return this.selectedCategories.length > 0 || this.selectedCapacities.length > 0;
  }

  trackFilteredProduct(_index: number, product: any): string {
    return `${this.filterAnimationRevision}-${product.id}`;
  }

  applyFilters() {
    this.filteredProducts = this.products.filter(p => {
      const matchCategory = this.selectedCategories.length === 0 || this.selectedCategories.includes(p.category);
      const matchCapacity = this.selectedCapacities.length === 0 || this.selectedCapacities.includes(p.capacity);
      return matchCategory && matchCapacity;
    });
    this.filterAnimationRevision++;
  }

  private capacityInLiters(product: any): number {
    return Number.parseInt(product.capacity, 10) || 0;
  }

  private syncCategoryQueryParam(): void {
    const category = this.selectedCategories.length === 1 ? this.selectedCategories[0] : null;
    if (this.route.snapshot.queryParamMap.get('category') === category) {
      return;
    }

    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { category },
      queryParamsHandling: 'merge',
      replaceUrl: true
    }).then(navigated => {
      if (!navigated) {
        console.error('Failed to update the product category filter in the URL.');
      }
    }).catch(error => {
      console.error('Failed to update the product category filter in the URL.', error);
    });
  }
}
