import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { ProductService } from '../../services/product.service';
import { CartService } from '../../services/cart.service';
import { WishlistService } from '../../services/wishlist.service';
import { AuthService } from '../../services/auth.service';
import { ToastService } from '../../services/toast.service';
import { Product } from '../../models/product.model';
import { ProductCard } from '../../components/product-card/product-card';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, ProductCard],
  templateUrl: './product-detail.html',
  styleUrl: './product-detail.css',
})
export class ProductDetail implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private productService = inject(ProductService);
  private cartService = inject(CartService);
  wishlistService = inject(WishlistService);
  authService = inject(AuthService);
  private toast = inject(ToastService);
  private cdr = inject(ChangeDetectorRef);

  product: Product | null = null;
  relatedProducts: Product[] = [];
  loading = true;
  notFound = false;

  selectedImageIndex = 0;
  quantity = 1;

  // Review form
  reviewRating = 5;
  reviewComment = '';
  submittingReview = false;

  readonly fallbackImage = 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&q=80&w=900';

  ngOnInit() {
    this.route.params.subscribe(params => {
      const id = params['id'];
      if (id) {
        this.loadProduct(id);
      }
    });
  }

  private loadProduct(id: string) {
    this.loading = true;
    this.notFound = false;
    this.selectedImageIndex = 0;
    this.quantity = 1;
    this.relatedProducts = [];

    this.productService.getProductById(id).subscribe({
      next: product => {
        if (!product) {
          this.product = null;
          this.notFound = true;
          this.loading = false;
          this.cdr.markForCheck();
          return;
        }
        this.product = product;
        this.loading = false;
        this.cdr.markForCheck();

        this.productService.getRelatedProducts(product.category, product.id).subscribe({
          next: related => {
            this.relatedProducts = related;
            this.cdr.markForCheck();
          }
        });
      },
      error: () => {
        this.product = null;
        this.notFound = true;
        this.loading = false;
        this.cdr.markForCheck();
      }
    });
  }

  get activeImage(): string {
    if (!this.product) return this.fallbackImage;
    const imgs = this.product.images || [];
    if (imgs.length > 0 && imgs[this.selectedImageIndex]) {
      return imgs[this.selectedImageIndex];
    }
    return this.product.imageUrl || this.fallbackImage;
  }

  get galleryImages(): string[] {
    if (!this.product) return [];
    return this.product.images && this.product.images.length > 0
      ? this.product.images
      : [this.product.imageUrl || this.fallbackImage];
  }

  selectImage(index: number) {
    this.selectedImageIndex = index;
  }

  onImgError(event: Event) {
    const img = event.target as HTMLImageElement;
    if (img.src !== this.fallbackImage) {
      img.src = this.fallbackImage;
    }
  }

  incrementQty() {
    if (this.product && this.quantity < this.product.stock) {
      this.quantity++;
    }
  }

  decrementQty() {
    if (this.quantity > 1) {
      this.quantity--;
    }
  }

  addToCart() {
    if (!this.product || this.product.stock === 0) return;
    this.cartService.addToCart(this.product, this.quantity);
  }

  buyNow() {
    if (!this.product || this.product.stock === 0) return;
    this.cartService.addToCart(this.product, this.quantity);
    this.router.navigate(['/checkout']);
  }

  toggleWishlist() {
    if (!this.product) return;
    this.wishlistService.toggle(this.product);
  }

  getStarArray(): number[] {
    return [1, 2, 3, 4, 5];
  }

  submitReview() {
    if (!this.product) return;
    if (!this.authService.isAuthenticated()) {
      this.toast.info('Please log in to write a review.');
      this.router.navigate(['/login']);
      return;
    }
    if (this.reviewComment.trim().length < 4) {
      this.toast.error('Please write at least 4 characters for your review.');
      return;
    }
    this.submittingReview = true;
    this.productService.addReview(this.product.id, this.reviewRating, this.reviewComment.trim()).subscribe({
      next: updated => {
        this.product = updated;
        this.reviewComment = '';
        this.reviewRating = 5;
        this.submittingReview = false;
        this.toast.success('Thank you! Your review has been posted.');
        this.cdr.markForCheck();
      },
      error: err => {
        this.toast.error(err.message);
        this.submittingReview = false;
        this.cdr.markForCheck();
      }
    });
  }
}
