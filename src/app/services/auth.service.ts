import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, throwError } from 'rxjs';
import { catchError, map, tap } from 'rxjs/operators';
import { getApiBaseUrl } from '../config/api';
import { ShippingAddress, UserProfile } from '../models/product.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private http = inject(HttpClient);
  private apiUrl = `${getApiBaseUrl()}/auth`;

  private readonly USER_KEY = 'mg_user';
  private readonly TOKEN_KEY = 'mg_token';

  private userSubject = new BehaviorSubject<UserProfile | null>(this.getUserFromStorage());
  user$ = this.userSubject.asObservable();

  currentUser = signal<UserProfile | null>(this.getUserFromStorage());
  userProfile = signal<UserProfile | null>(this.getUserFromStorage());

  isAuthenticated = computed(() => Boolean(this.currentUser() && this.getToken()));
  isAdmin = computed(() => this.currentUser()?.role === 'admin');

  constructor() {
    // Verify saved session silently against backend
    if (this.getToken()) {
      this.refreshProfile().subscribe({
        error: () => this.clearSession()
      });
    }
  }

  getToken(): string | null {
    if (typeof localStorage === 'undefined') return null;
    return localStorage.getItem(this.TOKEN_KEY);
  }

  private getUserFromStorage(): UserProfile | null {
    if (typeof localStorage === 'undefined') return null;
    try {
      const stored = localStorage.getItem(this.USER_KEY) || localStorage.getItem('user');
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  }

  private extractErrorMessage(err: any, fallback: string): string {
    if (err?.status === 0) {
      return 'Cannot reach the MobileGear backend server. Make sure the backend is running on port 5000.';
    }
    return err?.error?.error || err?.message || fallback;
  }

  login(email: string, password: string): Observable<{ token: string; user: UserProfile; message: string }> {
    return this.http.post<{ token: string; user: UserProfile; message: string }>(
      `${this.apiUrl}/login`,
      { email, password }
    ).pipe(
      tap(res => {
        if (res.user && res.token) {
          this.setSession(res.user, res.token);
        }
      }),
      catchError(err => throwError(() => new Error(this.extractErrorMessage(err, 'Login failed. Please check your credentials.'))))
    );
  }

  register(email: string, password: string, name: string): Observable<{ token: string; user: UserProfile; message: string }> {
    return this.http.post<{ token: string; user: UserProfile; message: string }>(
      `${this.apiUrl}/register`,
      { email, password, name }
    ).pipe(
      tap(res => {
        if (res.user && res.token) {
          this.setSession(res.user, res.token);
        }
      }),
      catchError(err => throwError(() => new Error(this.extractErrorMessage(err, 'Registration failed. Please try again.'))))
    );
  }

  refreshProfile(): Observable<UserProfile> {
    return this.http.get<{ user: UserProfile }>(`${this.apiUrl}/me`).pipe(
      map(res => res.user),
      tap(user => {
        if (user) {
          this.updateStoredUser(user);
        }
      })
    );
  }

  updateProfile(payload: { name?: string; phone?: string; defaultAddress?: ShippingAddress }): Observable<UserProfile> {
    return this.http.put<{ user: UserProfile; message: string }>(`${this.apiUrl}/profile`, payload).pipe(
      map(res => res.user),
      tap(user => {
        if (user) {
          this.updateStoredUser(user);
        }
      }),
      catchError(err => throwError(() => new Error(this.extractErrorMessage(err, 'Failed to update profile.'))))
    );
  }

  changePassword(currentPassword: string, newPassword: string): Observable<{ message: string }> {
    return this.http.put<{ message: string }>(`${this.apiUrl}/password`, { currentPassword, newPassword }).pipe(
      catchError(err => throwError(() => new Error(this.extractErrorMessage(err, 'Failed to update password.'))))
    );
  }

  private setSession(user: UserProfile, token: string) {
    localStorage.setItem(this.TOKEN_KEY, token);
    this.updateStoredUser(user);
  }

  private updateStoredUser(user: UserProfile) {
    const normalized: UserProfile = {
      ...user,
      uid: user.uid || user.id || '',
      displayName: user.displayName || user.name
    };
    localStorage.setItem(this.USER_KEY, JSON.stringify(normalized));
    localStorage.setItem('user', JSON.stringify(normalized));
    this.currentUser.set(normalized);
    this.userProfile.set(normalized);
    this.userSubject.next(normalized);
  }

  clearSession() {
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(this.TOKEN_KEY);
      localStorage.removeItem(this.USER_KEY);
      localStorage.removeItem('user');
    }
    this.currentUser.set(null);
    this.userProfile.set(null);
    this.userSubject.next(null);
  }

  logout() {
    this.clearSession();
  }
}
