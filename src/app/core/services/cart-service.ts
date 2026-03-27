import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { AuthService } from './auth-service';

// استيراد الـ Interfaces
import { Product } from '../models/product.model';
import { CartItem, AddToCartResponse, GetCartResponse } from '../models/cart.model';

@Injectable({ providedIn: 'root' })
export class CartService {
  private http = inject(HttpClient);
  private authService = inject(AuthService);
  private readonly API_URL = 'http://localhost:3000/api/cart';

  // تحديد النوع بدقة بدلاً من any
  private cartItemsSubject = new BehaviorSubject<CartItem[]>([]);
  cartItems$: Observable<CartItem[]> = this.cartItemsSubject.asObservable();

  constructor() {
    this.loadInitialCart();
  }

  // تحميل السلة عند البداية (من السيرفر أو LocalStorage)
  loadInitialCart(): void {
    if (this.authService.isLoggedIn()) {
      this.http.get<GetCartResponse>(this.API_URL).subscribe({
        next: (res: GetCartResponse) => {
          this.cartItemsSubject.next(res.items || []);
        },
        error: (err: Error) => {
          console.error('Failed to load API cart', err);
          this.cartItemsSubject.next([]);
        },
      });
    } else {
      const localData = localStorage.getItem('guestCart');
      const localCart: CartItem[] = localData ? JSON.parse(localData) : [];
      this.cartItemsSubject.next(localCart);
    }
  }

  // إضافة منتج أو تحديث كمية
  addToCart(product: Product | string, quantity: number = 1): void {
    if (this.authService.isLoggedIn()) {
      const pid = typeof product === 'string' ? product : product._id;

      this.http.post<AddToCartResponse>(`${this.API_URL}/add`, { 
        product_id: pid, 
        quantity 
      }).subscribe({
        next: (res: AddToCartResponse) => {
          // تحديث الـ Subject بالمصفوفة الجديدة من الباك إند
          this.cartItemsSubject.next([...res.cart.items]);
        },
        error: (err: any) => console.error('Add to cart error:', err)
      });
    } else {
      // منطق الزائر (Guest)
      if (typeof product === 'string') return; // الزائر لازم يبعت Object المنتج كامل

      const currentCart = [...this.cartItemsSubject.value];
      const index = currentCart.findIndex(item => 
        (typeof item.product_id === 'string' ? item.product_id : item.product_id._id) === product._id
      );

      if (index > -1) {
        currentCart[index].quantity += quantity;
      } else {
        currentCart.push({
          product_id: product,
          quantity: quantity,
          price_at_addition: product.price,
        });
      }
      this.updateLocalStorage(currentCart);
    }
  }

  // تقليل الكمية
  decreaseQty(productId: string): void {
    const cart = [...this.cartItemsSubject.value];
    const item = cart.find(i => {
      const id = typeof i.product_id === 'string' ? i.product_id : i.product_id._id;
      return id === productId;
    });

    if (item) {
      if (item.quantity > 1) {
        this.addToCart(productId, -1);
      } else {
        this.removeFromCart(productId);
      }
    }
  }

  // حذف منتج نهائياً
  removeFromCart(productId: string): void {
    if (this.authService.isLoggedIn()) {
      this.http.delete<AddToCartResponse>(`${this.API_URL}/${productId}`).subscribe({
        next: (res: AddToCartResponse) => {
          this.cartItemsSubject.next([...res.cart.items]);
          console.log('Item removed from database');
        },
        error: (err: any) => console.error('Delete failed:', err)
      });
    } else {
      const updatedCart = this.cartItemsSubject.value.filter(item => {
        const id = typeof item.product_id === 'string' ? item.product_id : item.product_id._id;
        return id !== productId;
      });
      this.updateLocalStorage(updatedCart);
    }
  }

  // دالة مساعدة لتحديث الـ LocalStorage والـ Subject معاً
  private updateLocalStorage(cart: CartItem[]): void {
    localStorage.setItem('guestCart', JSON.stringify(cart));
    this.cartItemsSubject.next([...cart]);
  }

  // الحصول على إجمالي عدد القطع في السلة
  getCartCount(): number {
    return this.cartItemsSubject.value.reduce((total, item) => total + item.quantity, 0);
  }

  // إفراغ السلة تماماً (مثلاً بعد الـ Logout أو الـ Checkout)
  clearCart(): void {
    this.cartItemsSubject.next([]);
    localStorage.removeItem('guestCart');
  }
}