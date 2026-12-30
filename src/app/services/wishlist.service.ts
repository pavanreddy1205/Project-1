import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError, map, tap } from 'rxjs/operators';
import { getApiBaseUrl } from '../config/api';
import { Product } from '../models/product.model';
import { AuthService } from './auth.service';
import { ToastService } from './toast.service';

@Injectable({
  providedIn: 'root'
})
export class WishlistService {
  private http = inject(HttpClient);
  private auth = inject(AuthService);
  private toast = inject(ToastService);
  private apiUrl = `${getApiBaseUrl()}/wishlist`;

  private readonly KEY = 'mg_wishlist';
  private wishlistIds = signal<string[]>(this.loadLocal());
  private syncedUserId: string | null = null;

  ids = computed(() => this.wishlistIds());
  count = computed(() => this.wishlistIds().length);

  constructor() {
    effect(() => {
      const user = this.auth.currentUser();
      const token = this.auth.getToken();
      if (user && token && user.uid !== this.syncedUserId) {
        this.syncedUserId = user.uid;
        this.http.get<{ ids: string[] }>(this.apiUrl).subscribe({
          next: res => {
            if (Array.isArray(res?.ids)) {
              this.wishlistIds.set(res.ids);
              this.saveLocal(res.ids);
            }
          },
          error: () => {}
        });
      } else if (!user) {
        this.syncedUserId = null;
      }
    });
  }

  private loadLocal(): string[] {
    if (typeof localStorage === 'undefined') return [];
    try {
      const raw = localStorage.getItem(this.KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  private saveLocal(ids: string[]) {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(this.KEY, JSON.stringify(ids));
    }
  }

  isInWishlist(productId: string): boolean {
    return this.wishlistIds().includes(productId);
  }

  toggle(product: Product) {
    const id = product.id;
    const currentlySaved = this.isInWishlist(id);
    const next = currentlySaved
      ? this.wishlistIds().filter(x => x !== id)
      : [id, ...this.wishlistIds()];

    this.wishlistIds.set(next);
    this.saveLocal(next);

    if (this.auth.getToken()) {
      this.http.post<{ action: string; ids: string[] }>(`${this.apiUrl}/${encodeURIComponent(id)}`, {})
        .pipe(tap(res => {
          if (Array.isArray(res?.ids)) {
            this.wishlistIds.set(res.ids);
            this.saveLocal(res.ids);
          }
        }))
        .subscribe({ error: () => {} });
    }

    if (currentlySaved) {
      this.toast.info(`Removed ${product.name} from wishlist`);
    } else {
      this.toast.success(`Saved ${product.name} to wishlist`);
    }
  }

  getWishlistProducts(): Observable<Product[]> {
    if (this.auth.getToken()) {
      return this.http.get<{ ids: string[]; items: Product[] }>(this.apiUrl).pipe(
        tap(res => {
          if (Array.isArray(res?.ids)) {
            this.wishlistIds.set(res.ids);
            this.saveLocal(res.ids);
          }
        }),
        map(res => res.items || []),
        catchError(() => of([]))
      );
    }
    return of([]);
  }
}
