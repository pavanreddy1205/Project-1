import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, of, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { getApiBaseUrl } from '../config/api';
import { Product, ProductQuery } from '../models/product.model';

export interface CategoryMeta {
  categories: { name: string; count: number }[];
  brands: string[];
  total: number;
}

@Injectable({
  providedIn: 'root'
})
export class ProductService {
  private http = inject(HttpClient);
  private apiUrl = `${getApiBaseUrl()}/products`;

  getProducts(query: ProductQuery = {}): Observable<Product[]> {
    let params = new HttpParams();
    if (query.category && query.category !== 'all') params = params.set('category', query.category);
    if (query.brand && query.brand !== 'all') params = params.set('brand', query.brand);
    if (query.search?.trim()) params = params.set('search', query.search.trim());
    if (query.minPrice !== undefined) params = params.set('minPrice', String(query.minPrice));
    if (query.maxPrice !== undefined) params = params.set('maxPrice', String(query.maxPrice));
    if (query.featured) params = params.set('featured', 'true');
    if (query.sort) params = params.set('sort', query.sort);

    return this.http.get<Product[]>(this.apiUrl, { params }).pipe(
      map(items => items.map(p => this.normalize(p))),
      catchError(err => {
        console.error('Failed to fetch products from API:', err);
        return of([]);
      })
    );
  }

  getProductById(id: string): Observable<Product | null> {
    return this.http.get<Product>(`${this.apiUrl}/${encodeURIComponent(id)}`).pipe(
      map(p => this.normalize(p)),
      catchError(err => {
        if (err?.status === 404) {
          return of(null);
        }
        console.error('Failed to load product:', err);
        return of(null);
      })
    );
  }

  getFeaturedProducts(): Observable<Product[]> {
    return this.getProducts({ featured: true }).pipe(
      map(items => items.slice(0, 8))
    );
  }

  getRelatedProducts(category: string, excludeId: string): Observable<Product[]> {
    return this.getProducts({ category, sort: 'rating' }).pipe(
      map(items => items.filter(p => p.id !== excludeId).slice(0, 4))
    );
  }

  getCategoriesMeta(): Observable<CategoryMeta> {
    return this.http.get<CategoryMeta>(`${this.apiUrl}/categories`).pipe(
      catchError(() => of({ categories: [], brands: [], total: 0 }))
    );
  }

  addReview(productId: string, rating: number, comment: string): Observable<Product> {
    return this.http.post<{ product: Product }>(
      `${this.apiUrl}/${encodeURIComponent(productId)}/reviews`,
      { rating, comment }
    ).pipe(
      map(res => this.normalize(res.product)),
      catchError(err => throwError(() => new Error(err?.error?.error || 'Could not submit review.')))
    );
  }

  createProduct(data: Partial<Product>): Observable<Product> {
    return this.http.post<{ product: Product }>(this.apiUrl, data).pipe(
      map(res => this.normalize(res.product)),
      catchError(err => throwError(() => new Error(err?.error?.error || 'Could not create product.')))
    );
  }

  updateProduct(id: string, data: Partial<Product>): Observable<Product> {
    return this.http.put<{ product: Product }>(`${this.apiUrl}/${encodeURIComponent(id)}`, data).pipe(
      map(res => this.normalize(res.product)),
      catchError(err => throwError(() => new Error(err?.error?.error || 'Could not update product.')))
    );
  }

  deleteProduct(id: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.apiUrl}/${encodeURIComponent(id)}`).pipe(
      catchError(err => throwError(() => new Error(err?.error?.error || 'Could not delete product.')))
    );
  }

  private normalize(p: Product): Product {
    const images = Array.isArray(p.images) && p.images.length > 0
      ? p.images.filter(Boolean)
      : (p.imageUrl ? [p.imageUrl] : []);
    return {
      ...p,
      imageUrl: p.imageUrl || images[0] || 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&q=80&w=900',
      images: images.length > 0 ? images : ['https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&q=80&w=900'],
      reviews: Array.isArray(p.reviews) ? p.reviews : []
    };
  }
}
