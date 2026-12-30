import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { getApiBaseUrl } from '../config/api';
import { AdminStats, UserProfile } from '../models/product.model';

@Injectable({
  providedIn: 'root'
})
export class AdminService {
  private http = inject(HttpClient);
  private baseUrl = getApiBaseUrl();

  getStats(): Observable<AdminStats> {
    return this.http.get<AdminStats>(`${this.baseUrl}/admin/stats`).pipe(
      catchError(err => throwError(() => new Error(err?.error?.error || 'Could not load dashboard stats.')))
    );
  }

  getUsers(): Observable<UserProfile[]> {
    return this.http.get<UserProfile[]>(`${this.baseUrl}/admin/users`).pipe(
      catchError(err => throwError(() => new Error(err?.error?.error || 'Could not load users.')))
    );
  }

  subscribeNewsletter(email: string): Observable<{ message: string; alreadySubscribed: boolean }> {
    return this.http.post<{ message: string; alreadySubscribed: boolean }>(
      `${this.baseUrl}/newsletter`,
      { email }
    ).pipe(
      catchError(err => throwError(() => new Error(err?.error?.error || 'Subscription failed. Please try again.')))
    );
  }
}
