import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CartService } from '../../services/cart.service';
import { OrderService } from '../../services/order.service';
import { AuthService } from '../../services/auth.service';
import { ToastService } from '../../services/toast.service';
import { firstValueFrom } from 'rxjs';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './checkout.html',
  styleUrl: './checkout.css',
})
export class Checkout implements OnInit {
  cartService = inject(CartService);
  private orderService = inject(OrderService);
  authService = inject(AuthService);
  private toast = inject(ToastService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  address = {
    fullName: '',
    email: '',
    street: '',
    city: '',
    state: 'Telangana',
    zip: '',
    phone: ''
  };

  paymentMethod: 'COD' | 'Card' | 'UPI' = 'COD';
  cardNumber = '';
  expiryDate = '';
  cvv = '';
  upiId = '';

  loading = false;
  success = false;
  placedOrderNumber = '';
  error = '';

  ngOnInit() {
    const user = this.authService.currentUser();
    if (user) {
      this.address.fullName = user.defaultAddress?.name || user.displayName || user.name || '';
      this.address.email = user.defaultAddress?.email || user.email || '';
      this.address.street = user.defaultAddress?.address || '';
      this.address.city = user.defaultAddress?.city || '';
      this.address.state = user.defaultAddress?.state || 'Telangana';
      this.address.zip = user.defaultAddress?.zip || '';
      this.address.phone = user.defaultAddress?.phone || user.phone || '';
    }
  }

  async onPlaceOrder() {
    if (this.cartService.items().length === 0) return;

    this.error = '';
    if (!this.address.fullName || !this.address.street || !this.address.city || !this.address.zip || !this.address.phone) {
      this.error = 'Please fill in all required shipping address fields.';
      return;
    }

    if (this.paymentMethod === 'Card' && (!this.cardNumber || !this.expiryDate || !this.cvv)) {
      this.error = 'Please enter complete card details.';
      return;
    }

    if (this.paymentMethod === 'UPI' && !this.upiId.includes('@')) {
      this.error = 'Please enter a valid UPI ID (e.g. name@upi).';
      return;
    }

    this.loading = true;
    try {
      const user = this.authService.currentUser();

      const res = await firstValueFrom(this.orderService.placeOrder({
        userId: user?.uid || 'guest',
        items: this.cartService.items().map(item => ({
          productId: item.product.id,
          name: item.product.name,
          price: item.product.price,
          quantity: item.quantity,
          imageUrl: item.product.imageUrl,
          category: item.product.category
        })),
        totalAmount: this.cartService.totalPrice(),
        shippingAddress: {
          name: this.address.fullName,
          email: this.address.email,
          address: this.address.street,
          city: this.address.city,
          state: this.address.state,
          zip: this.address.zip,
          phone: this.address.phone
        },
        paymentMethod: this.paymentMethod
      }));

      this.placedOrderNumber = res.orderNumber || res.orderId;
      this.success = true;
      this.cartService.clearCart();
      this.toast.success('Order placed successfully!');
    } catch (e: any) {
      this.error = e.message || 'Could not place order.';
      this.toast.error(this.error);
    } finally {
      this.loading = false;
      this.cdr.markForCheck();
    }
  }
}
