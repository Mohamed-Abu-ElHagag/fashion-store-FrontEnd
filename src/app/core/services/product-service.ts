import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Category, Product, ProductResponse } from '../models/product.model';

@Injectable({
  providedIn: 'root',
})
export class ProductService {
  private http = inject(HttpClient);
  private readonly API_URL = 'http://localhost:3000/api/products';
  private readonly CAT_API_URL = 'http://localhost:3000/api/categories';

  // جلب كل الكاتيجوريز بدون any
  getCategories(): Observable<Category[]> {
    return this.http.get<Category[]>(this.CAT_API_URL);
  }

  // جلب المنتجات (الفلترة بتبعت الـ ID بتاع الكاتيجوري)
  getProducts(category?: string, keyword?: string): Observable<ProductResponse> {
    let params = new HttpParams();
    if (category) params = params.set('category', category);
    if (keyword) params = params.set('keyword', keyword);

    return this.http.get<ProductResponse>(this.API_URL, { params });
  }

  // جلب منتج واحد بالـ Slug
  getProductBySlug(slug: string): Observable<Product> {
    return this.http.get<Product>(`${this.API_URL}/${slug}`);
  }

  // إضافة منتج (للأدمن)
  createProduct(productData: FormData): Observable<{ message: string; product: Product }> {
    const token = localStorage.getItem('token');

    // 1. تجهيز الـ Headers بالتوكن
    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);

    // 2. تمرير الـ headers كبارامتر تالت (ده اللي كان ناقص) 👇
    return this.http.post<{ message: string; product: Product }>(this.API_URL, productData, {
      headers,
    });
  }

 updateProduct(id: string, productData: FormData): Observable<{ product: Product }> {
  const token = localStorage.getItem('token');
  const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);

  return this.http.put<{ product: Product }>(`${this.API_URL}/${id}`, productData, { headers });
}

  // حذف منتج (Soft Delete)
  deleteProduct(id: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.API_URL}/${id}`);
  }
}
