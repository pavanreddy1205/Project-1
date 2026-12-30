import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { getApiBaseUrl } from '../config/api';
import { Product } from '../models/product.model';
import { CartItem } from '../models/cart-item.model';
import { AuthService } from './auth.service';
import { ToastService } from './toast.service';

@Injectable({
  providedIn: 'root'
})
export class CartService {
  private http = inject(HttpClient);
  private auth = inject(AuthService);
  private toast = inject(ToastService);
  private apiUrl = `${getApiBaseUrl()}/cart`;

  private cartItems = signal<CartItem[]>(this.loadCart());
  private syncedUserId: string | null = null;

  items = computed(() => this.cartItems());

  totalItems = computed(() =>
    this.cartItems().reduce((acc, item) => acc + item.quantity, 0)
  );

  totalPrice = computed(() =>
    this.cartItems().reduce((acc, item) => acc + (item.product.price * item.quantity), 0)
  );

  constructor() {
    effect(() => {
      const user = this.auth.currentUser();
      const token = this.auth.getToken();
      if (user && token && user.uid !== this.syncedUserId) {
        this.syncedUserId = user.uid;
        this.syncFromServer();
      } else if (!user) {
        this.syncedUserId = null;
      }
    });
  }

  private loadCart(): CartItem[] {
    if (typeof localStorage === 'undefined') return [];
    try {
      const saved = localStorage.getItem('cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  }

  private saveToStorage() {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem('cart', JSON.stringify(this.cartItems()));
    }
    this.pushToServer();
  }

  private syncFromServer() {
    this.http.get<{ items: CartItem[] }>(this.apiUrl).subscribe({
      next: res => {
        const local = this.cartItems();
        const remote = res?.items || [];
        if (remote.length === 0 && local.length > 0) {
          this.pushToServer();
          return;
        }
        // Merge remote + local keeping highest quantity per product
        const map = new Map<string, CartItem>();
        for (const item of remote) {
          map.set(item.product.id, item);
        }
        for (const item of local) {
          const existing = map.get(item.product.id);
          if (!existing) {
            map.set(item.product.id, item);
          } else {
            map.set(item.product.id, { ...existing, quantity: Math.max(existing.quantity, item.quantity) });
          }
        }
        this.cartItems.set(Array.from(map.values()));
        localStorage.setItem('cart', JSON.stringify(this.cartItems()));
        if (local.length > 0) this.pushToServer();
      },
      error: () => { /* Ignore sync failure silently */ }
    });
  }

  private pushToServer() {
    if (!this.auth.getToken()) return;
    const compact = this.cartItems().map(i => ({
      id: i.id,
      productId: i.product.id,
      quantity: i.quantity
    }));
    this.http.put(this.apiUrl, { items: compact }).subscribe({ error: () => {} });
  }

  addToCart(product: Product, qty = 1) {
    const safeQty = Math.max(1, qty);
    const currentItems = this.cartItems();
    const existing = currentItems.find(item => item.product.id === product.id);

    if (existing) {
      const nextQty = Math.min(product.stock || 99, existing.quantity + safeQty);
      this.cartItems.update(items =>
        items.map(item =>
          item.product.id === product.id
            ? { ...item, product, quantity: nextQty }
            : item
        )
      );
    } else {
      this.cartItems.update(items => [
        ...items,
        { id: `ci_${product.id}_${Date.now()}`, product, quantity: Math.min(product.stock || 99, safeQty) }
      ]);
    }
    this.saveToStorage();
    this.toast.success(`Added ${product.name} to your bag`);
  }

  updateQuantity(productId: string, quantity: number) {
    if (quantity <= 0) {
      this.removeFromCart(productId);
      return;
    }

    this.cartItems.update(items =>
      items.map(item => {
        if (item.product.id !== productId) return item;
        const maxStock = item.product.stock > 0 ? item.product.stock : 99;
        return { ...item, quantity: Math.min(maxStock, quantity) };
      })
    );
    this.saveToStorage();
  }

  removeFromCart(productId: string) {
    this.cartItems.update(items =>
      items.filter(item => item.product.id !== productId)
    );
    this.saveToStorage();
    this.toast.info('Item removed from bag');
  }

  clearCart() {
    this.cartItems.set([]);
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem('cart', '[]');
    }
    if (this.auth.getToken()) {
      this.http.delete(this.apiUrl).subscribe({ error: () => {} });
    }
  }
}
