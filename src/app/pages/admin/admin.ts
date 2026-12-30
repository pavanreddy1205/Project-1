import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { AdminService } from '../../services/admin.service';
import { ProductService } from '../../services/product.service';
import { OrderService } from '../../services/order.service';
import { ToastService } from '../../services/toast.service';
import { AdminStats, Order, Product, ProductCategory, UserProfile } from '../../models/product.model';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './admin.html'
})
export class Admin implements OnInit {
  private adminService = inject(AdminService);
  private productService = inject(ProductService);
  private orderService = inject(OrderService);
  private toast = inject(ToastService);
  private cdr = inject(ChangeDetectorRef);

  activeTab: 'overview' | 'products' | 'orders' | 'users' = 'overview';
  loading = true;

  stats: AdminStats | null = null;
  products: Product[] = [];
  orders: Order[] = [];
  users: UserProfile[] = [];
  productSearch = '';

  // Product Form Modal
  showForm = false;
  editingId: string | null = null;
  savingProduct = false;
  form = {
    name: '',
    brand: '',
    category: 'mobile' as ProductCategory,
    price: 0,
    originalPrice: 0,
    stock: 10,
    description: '',
    imageUrlsText: '',
    seller: 'MobileGear Official',
    featured: false
  };

  readonly orderStatuses: Order['orderStatus'][] = ['Processing', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'];
  readonly categories: ProductCategory[] = ['mobile', 'audio', 'wearable', 'tablet', 'accessory'];

  ngOnInit() {
    this.loadAll();
  }

  loadAll() {
    this.loading = true;
    this.adminService.getStats().subscribe({
      next: s => {
        this.stats = s;
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: err => {
        this.toast.error(err.message);
        this.loading = false;
        this.cdr.markForCheck();
      }
    });
    this.productService.getProducts({ sort: 'newest' }).subscribe(list => {
      this.products = list;
      this.cdr.markForCheck();
    });
    this.orderService.getAllOrders().subscribe({
      next: list => {
        this.orders = list;
        this.cdr.markForCheck();
      },
      error: () => {}
    });
    this.adminService.getUsers().subscribe({
      next: list => {
        this.users = list;
        this.cdr.markForCheck();
      },
      error: () => {}
    });
  }

  get filteredProducts(): Product[] {
    const q = this.productSearch.trim().toLowerCase();
    if (!q) return this.products;
    return this.products.filter(p =>
      p.name.toLowerCase().includes(q) ||
      (p.brand || '').toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q)
    );
  }

  openCreateModal() {
    this.editingId = null;
    this.form = {
      name: '',
      brand: '',
      category: 'mobile',
      price: 19999,
      originalPrice: 22999,
      stock: 25,
      description: '',
      imageUrlsText: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&q=80&w=900',
      seller: 'MobileGear Official',
      featured: false
    };
    this.showForm = true;
  }

  openEditModal(p: Product) {
    this.editingId = p.id;
    this.form = {
      name: p.name,
      brand: p.brand || '',
      category: p.category,
      price: p.price,
      originalPrice: p.originalPrice || p.price,
      stock: p.stock,
      description: p.description || '',
      imageUrlsText: (p.images && p.images.length > 0 ? p.images : [p.imageUrl]).join('\n'),
      seller: p.seller || 'MobileGear Official',
      featured: Boolean(p.featured)
    };
    this.showForm = true;
  }

  closeModal() {
    this.showForm = false;
    this.editingId = null;
  }

  saveProduct() {
    if (!this.form.name.trim() || this.form.price <= 0) {
      this.toast.error('Please enter a valid product name and positive price.');
      return;
    }
    const images = this.form.imageUrlsText
      .split('\n')
      .map(s => s.trim())
      .filter(Boolean);

    const payload: Partial<Product> = {
      name: this.form.name.trim(),
      brand: this.form.brand.trim() || 'MobileGear',
      category: this.form.category,
      price: Number(this.form.price),
      originalPrice: Number(this.form.originalPrice) || Number(this.form.price),
      stock: Number(this.form.stock),
      description: this.form.description.trim(),
      imageUrl: images[0] || 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&q=80&w=900',
      images: images.length > 0 ? images : undefined,
      seller: this.form.seller.trim() || 'MobileGear Official',
      featured: this.form.featured
    };

    this.savingProduct = true;
    const req$ = this.editingId
      ? this.productService.updateProduct(this.editingId, payload)
      : this.productService.createProduct(payload);

    req$.subscribe({
      next: () => {
        this.toast.success(this.editingId ? 'Product updated.' : 'Product created.');
        this.savingProduct = false;
        this.closeModal();
        this.loadAll();
        this.cdr.markForCheck();
      },
      error: err => {
        this.toast.error(err.message);
        this.savingProduct = false;
        this.cdr.markForCheck();
      }
    });
  }

  deleteProduct(p: Product) {
    if (!confirm(`Delete "${p.name}"? This cannot be undone.`)) return;
    this.productService.deleteProduct(p.id).subscribe({
      next: () => {
        this.toast.success('Product deleted.');
        this.loadAll();
      },
      error: err => this.toast.error(err.message)
    });
  }

  changeOrderStatus(order: Order, nextStatus: Order['orderStatus']) {
    this.orderService.updateOrderStatus(order._id, nextStatus).subscribe({
      next: updated => {
        this.orders = this.orders.map(o => o._id === updated._id ? updated : o);
        this.toast.success(`Order ${order.orderNumber || ''} updated to ${nextStatus}`);
        this.cdr.markForCheck();
        this.adminService.getStats().subscribe(s => {
          this.stats = s;
          this.cdr.markForCheck();
        });
      },
      error: err => this.toast.error(err.message)
    });
  }

  getObjectEntries(obj: Record<string, number> | undefined): { key: string; value: number }[] {
    if (!obj) return [];
    return Object.entries(obj).map(([key, value]) => ({ key, value }));
  }

  getStatusClass(status: string): string {
    switch (status.toLowerCase()) {
      case 'delivered':
      case 'paid':
        return 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400';
      case 'shipped':
        return 'bg-sky-500/15 text-sky-600 dark:text-sky-400';
      case 'processing':
      case 'confirmed':
        return 'bg-amber-500/15 text-amber-600 dark:text-amber-400';
      case 'cancelled':
      case 'refunded':
        return 'bg-red-500/15 text-red-600 dark:text-red-400';
      default:
        return 'bg-bg-secondary text-muted';
    }
  }
}
