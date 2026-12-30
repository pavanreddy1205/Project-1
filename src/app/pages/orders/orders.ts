import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { OrderService } from '../../services/order.service';
import { AuthService } from '../../services/auth.service';
import { ToastService } from '../../services/toast.service';
import { Order } from '../../models/product.model';

@Component({
  selector: 'app-orders',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './orders.html',
  styleUrl: './orders.css'
})
export class Orders implements OnInit {
  private orderService = inject(OrderService);
  private authService = inject(AuthService);
  private toast = inject(ToastService);
  private cdr = inject(ChangeDetectorRef);

  orders: Order[] = [];
  loading = true;
  error = '';

  ngOnInit() {
    this.loadOrders();
  }

  loadOrders() {
    const user = this.authService.currentUser();
    if (!user) {
      this.loading = false;
      return;
    }
    this.loading = true;
    this.error = '';
    this.orderService.getUserOrders(user.uid).subscribe({
      next: list => {
        this.orders = list;
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: err => {
        this.error = err.message;
        this.loading = false;
        this.cdr.markForCheck();
      }
    });
  }

  canCancel(order: Order): boolean {
    return order.orderStatus === 'Processing' || order.orderStatus === 'Confirmed';
  }

  cancelOrder(order: Order) {
    if (!confirm(`Cancel order ${order.orderNumber || order._id}?`)) return;
    this.orderService.cancelOrder(order._id).subscribe({
      next: updated => {
        this.orders = this.orders.map(o => o._id === updated._id ? updated : o);
        this.toast.success('Order cancelled and stock restored.');
        this.cdr.markForCheck();
      },
      error: err => this.toast.error(err.message)
    });
  }

  getStatusClass(status: string): string {
    switch (status.toLowerCase()) {
      case 'delivered':
      case 'paid':
        return 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/15';
      case 'shipped':
        return 'text-sky-600 dark:text-sky-400 bg-sky-500/15';
      case 'confirmed':
      case 'processing':
        return 'text-amber-600 dark:text-amber-400 bg-amber-500/15';
      case 'cancelled':
      case 'refunded':
        return 'text-red-600 dark:text-red-400 bg-red-500/15';
      default:
        return 'text-muted bg-bg-secondary';
    }
  }
}
