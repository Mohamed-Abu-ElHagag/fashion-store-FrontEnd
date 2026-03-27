import { Injectable, Injector, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { jwtDecode } from 'jwt-decode';
import { ILoginData, ILoginRes, IRegisterData, ITokenData } from '../models/auth.model';
import { CartService } from './cart-service'; // استيراد السيرفس هنا

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private injector = inject(Injector); // بنحقن الـ Injector بدل الـ CartService
  private baseUrl = 'http://localhost:3000/api/auth';

  private currentUserSubject = new BehaviorSubject<ITokenData | null>(this.getDecodedToken());
  public currentUser$ = this.currentUserSubject.asObservable();
  cartService: any;

  login(credentials: ILoginData): Observable<ILoginRes> {
    // سحب السلة مباشرة من الـ localStorage لضمان عدم حدوث Circular Dependency
    const guestCart = JSON.parse(localStorage.getItem('guestCart') || '[]');

    return this.http.post<ILoginRes>(`${this.baseUrl}/login`, { ...credentials, guestCart }).pipe(
      tap((res) => {
        localStorage.setItem('token', res.token);
        const decoded = jwtDecode<ITokenData>(res.token);
        this.currentUserSubject.next(decoded);

        localStorage.removeItem('guestCart');

        // 🔥 هنا بننادي على الـ CartService "عند الطلب"
        const cartService = this.injector.get(CartService);
        cartService.loadInitialCart();
      }),
    );
  }

  register(userData: IRegisterData): Observable<ILoginRes> {
    return this.http.post<ILoginRes>(`${this.baseUrl}/register`, userData).pipe(
      tap((res) => {
        if (res.token) {
          localStorage.setItem('token', res.token);
          const decoded = jwtDecode<ITokenData>(res.token);
          this.currentUserSubject.next(decoded);

          const cartService = this.injector.get(CartService);
          cartService.loadInitialCart();
        }
      }),
    );
  }

  private getDecodedToken(): ITokenData | null {
    const token = localStorage.getItem('token');
    if (!token) return null;
    try {
      const decoded = jwtDecode<ITokenData>(token);
      const currentTime = Date.now() / 1000;
      if (decoded.exp && decoded.exp < currentTime) {
        this.logout();
        return null;
      }
      return decoded;
    } catch {
      return null;
    }
  }

  logout(): void {
    localStorage.clear();
    this.currentUserSubject.next(null);
    const cartService = this.injector.get(CartService);
    // لما يخرج، السلة ترجع فاضية (أو لو عايز تحمل سلة زائر جديدة)
    cartService.clearCart();
  }

  isLoggedIn(): boolean {
    const user = this.currentUserSubject.value;
    if (!user) return false;
    const currentTime = Date.now() / 1000;
    return user.exp ? user.exp > currentTime : true;
  }
}
