import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { CurrencyPipe, CommonModule } from '@angular/common';
import { Router } from '@angular/router';

import { OrderService } from '../../../core/services/order-service';
import { CartService } from '../../../core/services/cart-service';
// استيراد الموديلات الجديدة
import { OrderRequest, OrderResponse } from '../../../core/models/order.model';
import { CartItem } from '../../../core/models/cart.model'; // تأكد من المسار

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [ReactiveFormsModule, CurrencyPipe, CommonModule],
  templateUrl: './checkout.html',
  styleUrl: './checkout.css',
})
export class Checkout implements OnInit {
  private fb = inject(FormBuilder);
  private orderService = inject(OrderService);
  private cartService = inject(CartService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  // ✅ استخدمنا النوع اللي إنت لسه معرفه حالا
  cartItems: CartItem[] = []; 
  isSubmitting = false;

  checkoutForm = this.fb.group({
    shipping_address: ['', [Validators.required, Validators.minLength(10)]],
    phone_number: ['', [Validators.required, Validators.pattern('^[0-9]{11}$')]]
  });

  ngOnInit(): void {
    // الأنجولار دلوقتي عارف إن الـ items هي CartItem[]
    this.cartService.cartItems$.subscribe((items: CartItem[]) => {
      this.cartItems = items;
      this.cdr.detectChanges();
    });
  }

  getTotalAmount(): number {
    return this.cartItems.reduce((acc, item) => acc + (item.price_at_addition * item.quantity), 0);
  }

  confirmOrder(): void {
    if (this.isSubmitting || this.checkoutForm.invalid) return;

    this.isSubmitting = true;
    this.cdr.detectChanges(); 

    // ✅ تحويل بيانات الفورم لـ OrderRequest بشكل صريح
    // بنستخدم ! أو casting لأننا متأكدين إن الـ Form Valid
    const orderData: OrderRequest = {
      shipping_address: this.checkoutForm.get('shipping_address')?.value as string,
      phone_number: this.checkoutForm.get('phone_number')?.value as string
    };

    this.orderService.placeOrder(orderData).subscribe({
      next: (res: OrderResponse) => {
        alert(res.message);
        this.cartService.clearCart();
        this.router.navigate(['/order-success']); 
      },
      error: (err) => {
        this.isSubmitting = false; 
        this.cdr.detectChanges();
        console.error('Full Error:', err);
        alert(err.error?.message || 'Check your connection or stock');
      }
    });
  }
}