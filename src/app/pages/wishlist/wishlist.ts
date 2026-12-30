import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { WishlistService } from '../../services/wishlist.service';
import { ProductService } from '../../services/product.service';
import { AuthService } from '../../services/auth.service';
import { Product } from '../../models/product.model';
import { ProductCard } from '../../components/product-card/product-card';

@Component({
  selector: 'app-wishlist',
  standalone: true,
  imports: [CommonModule, RouterModule, ProductCard],
  template: `
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 min-h-screen">
      <div class="flex flex-wrap items-center justify-between gap-4 mb-10">
        <div>
          <span class="text-red-600 font-black text-xs uppercase tracking-[0.25em]">Saved Items</span>
          <h1 class="text-3xl sm:text-5xl font-black text-main tracking-tight mt-1">My Wishlist</h1>
        </div>
        <span class="px-4 py-1.5 rounded-full bg-red-600/10 text-red-600 text-xs font-black uppercase tracking-wider border border-red-500/20">
          {{ items.length }} saved
        </span>
      </div>

      @if (loading) {
      <div class="flex justify-center py-24">
        <div class="w-12 h-12 border-4 border-red-500/30 border-t-red-600 rounded-full animate-spin"></div>
      </div>
      } @else if (items.length > 0) {
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        @for (product of items; track product.id) {
        <app-product-card [product]="product"></app-product-card>
        }
      </div>
      } @else {
      <div class="text-center py-24 glass rounded-3xl border border-glass-border px-6">
        <div class="w-20 h-20 bg-bg-secondary rounded-3xl flex items-center justify-center mx-auto mb-6 text-muted">
          <i class="far fa-heart text-3xl"></i>
        </div>
        <h2 class="text-2xl font-black text-main mb-2">Your wishlist is empty</h2>
        <p class="text-muted text-sm mb-8 max-w-md mx-auto">
          Tap the heart icon on any product to save it here for later.
        </p>
        <a routerLink="/products" class="inline-flex items-center gap-2 px-8 py-3.5 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold text-sm">
          Explore Catalog
        </a>
      </div>
      }
    </div>
  `
})
export class Wishlist implements OnInit {
  private wishlistService = inject(WishlistService);
  private productService = inject(ProductService);
  private authService = inject(AuthService);
  private cdr = inject(ChangeDetectorRef);

  items: Product[] = [];
  loading = true;

  ngOnInit() {
    if (this.authService.isAuthenticated()) {
      this.wishlistService.getWishlistProducts().subscribe(list => {
        this.items = list;
        this.loading = false;
        this.cdr.markForCheck();
      });
    } else {
      const savedIds = this.wishlistService.ids();
      if (savedIds.length === 0) {
        this.loading = false;
        return;
      }
      this.productService.getProducts().subscribe(all => {
        this.items = all.filter(p => savedIds.includes(p.id));
        this.loading = false;
        this.cdr.markForCheck();
      });
    }
  }
}
