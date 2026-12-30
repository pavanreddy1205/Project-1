import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { getApiBaseUrl } from '../config/api';
import { Order, OrderRequest } from '../models/product.model';

@Injectable({
  providedIn: 'root'
})
export class OrderService {
  private http = inject(HttpClient);
  private apiUrl = `${getApiBaseUrl()}/orders`;

  placeOrder(orderData: OrderRequest): Observable<{ message: string; orderId: string; orderNumber: string; status: string; order: Order }> {
    return this.http.post<{ message: string; orderId: string; orderNumber: string; status: string; order: Order }>(
      this.apiUrl,
      orderData
    ).pipe(
      catchError(err => throwError(() => new Error(err?.error?.error || 'Failed to place order. Please check your connection and try again.')))
    );
  }

  getUserOrders(userId: string): Observable<Order[]> {
    return this.http.get<Order[]>(`${this.apiUrl}/user/${encodeURIComponent(userId)}`).pipe(
      catchError(err => throwError(() => new Error(err?.error?.error || 'Could not load orders.')))
    );
  }

  getAllOrders(): Observable<Order[]> {
    return this.http.get<Order[]>(this.apiUrl).pipe(
      catchError(err => throwError(() => new Error(err?.error?.error || 'Could not load all orders.')))
    );
  }

  getOrderById(orderId: string): Observable<Order> {
    return this.http.get<Order>(`${this.apiUrl}/${encodeURIComponent(orderId)}`);
  }

  updateOrderStatus(orderId: string, orderStatus: Order['orderStatus'], paymentStatus?: Order['paymentStatus']): Observable<Order> {
    return this.http.patch<{ order: Order }>(`${this.apiUrl}/${encodeURIComponent(orderId)}/status`, {
      orderStatus,
      ...(paymentStatus ? { paymentStatus } : {})
    }).pipe(
      map(res => res.order),
      catchError(err => throwError(() => new Error(err?.error?.error || 'Failed to update order status.')))
    );
  }

  cancelOrder(orderId: string): Observable<Order> {
    return this.http.post<{ order: Order }>(`${this.apiUrl}/${encodeURIComponent(orderId)}/cancel`, {}).pipe(
      map(res => res.order),
      catchError(err => throwError(() => new Error(err?.error?.error || 'Could not cancel order.')))
    );
  }
}
