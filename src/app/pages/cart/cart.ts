import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';
import { CartService } from '../../services/cart.service';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, RouterModule, LucideAngularModule],
  templateUrl: './cart.html',
  styleUrl: './cart.css',
})
export class Cart {
  cartService = inject(CartService);

  increaseQuantity(productId: string, current: number) {
    this.cartService.updateQuantity(productId, current + 1);
  }

  decreaseQuantity(productId: string, current: number) {
    this.cartService.updateQuantity(productId, current - 1);
  }

  removeItem(productId: string) {
    this.cartService.removeFromCart(productId);
  }
}
