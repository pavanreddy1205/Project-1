import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { ProductService } from '../../services/product.service';
import { ProductCard } from '../../components/product-card/product-card';
import { Product, ProductQuery } from '../../models/product.model';
import { Subject, debounceTime, distinctUntilChanged } from 'rxjs';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, ProductCard],
  templateUrl: './product-list.html',
  styleUrl: './product-list.css',
})
export class ProductList implements OnInit {
  private productService = inject(ProductService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  products: Product[] = [];
  brands: string[] = [];
  loading = true;

  selectedCategory = 'all';
  selectedBrand = 'all';
  selectedSort: NonNullable<ProductQuery['sort']> = 'featured';
  searchQuery = '';
  maxPrice: number | null = null;

  private searchTrigger = new Subject<string>();

  readonly categories = [
    { key: 'all', label: 'All' },
    { key: 'mobile', label: 'Mobiles' },
    { key: 'audio', label: 'Audio' },
    { key: 'wearable', label: 'Wearables' },
    { key: 'tablet', label: 'Tablets' },
    { key: 'accessory', label: 'Accessories' }
  ];

  ngOnInit() {
    this.productService.getCategoriesMeta().subscribe(meta => {
      this.brands = meta.brands || [];
      this.cdr.markForCheck();
    });

    this.searchTrigger.pipe(
      debounceTime(200),
      distinctUntilChanged()
    ).subscribe(() => {
      this.loadProducts();
    });

    this.route.queryParams.subscribe(params => {
      this.selectedCategory = params['category'] || 'all';
      if (params['search'] !== undefined) {
        this.searchQuery = params['search'];
      }
      if (params['sort']) {
        this.selectedSort = params['sort'];
      }
      this.loadProducts();
    });
  }

  get headingLabel(): string {
    const match = this.categories.find(c => c.key === this.selectedCategory);
    return match && match.key !== 'all' ? match.label : 'All Products';
  }

  selectCategory(cat: string) {
    this.selectedCategory = cat;
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { category: cat === 'all' ? null : cat },
      queryParamsHandling: 'merge'
    });
  }

  onSearchInput(value: string) {
    this.searchQuery = value;
    this.searchTrigger.next(value);
  }

  onFilterChange() {
    this.loadProducts();
  }

  resetFilters() {
    this.selectedCategory = 'all';
    this.selectedBrand = 'all';
    this.selectedSort = 'featured';
    this.searchQuery = '';
    this.maxPrice = null;
    this.router.navigate(['/products']);
    this.loadProducts();
  }

  loadProducts() {
    this.loading = true;
    this.productService.getProducts({
      category: this.selectedCategory,
      brand: this.selectedBrand,
      search: this.searchQuery,
      sort: this.selectedSort,
      maxPrice: this.maxPrice ?? undefined
    }).subscribe({
      next: items => {
        this.products = items;
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: () => {
        this.products = [];
        this.loading = false;
        this.cdr.markForCheck();
      }
    });
  }
}
