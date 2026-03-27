import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { CartService } from '../../../core/services/cart-service';
import { AuthService } from '../../../core/services/auth-service';
import { ITokenData } from '../../../core/models/auth.model';


@Component({
  selector: 'app-navbar',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './navbar.html',
  styleUrl: './navbar.css',
})
export class Navbar implements OnInit {
private authService = inject(AuthService);
  private cartService = inject(CartService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef); // 2. احقن الـ CDR هنا ✅

  cartCount = 0;
  userName: string | null = null;

  ngOnInit(): void {
    // 3. تعديل مراقبة السلة لحل الـ NG0100
    this.cartService.cartItems$.subscribe(items => {
      // الـ setTimeout دي هي "السحر" اللي بيمنع الـ Error 🔥
      setTimeout(() => {
        this.cartCount = items.reduce((acc, item) => acc + item.quantity, 0);
        this.cdr.detectChanges(); // إجبار التحديث
      }, 0);
    });

    // مراقبة حالة المستخدم
    this.authService.currentUser$.subscribe({
      next: (user: ITokenData | null) => {
        setTimeout(() => {
          this.userName = user ? user.name : null;
          this.cdr.detectChanges();
        }, 0);
      }
    });
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  isLoggedIn(): boolean {
    return this.authService.isLoggedIn();
  }

}
