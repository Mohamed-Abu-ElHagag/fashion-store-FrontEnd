// في ملف cart.ts
import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { CartService } from '../../../core/services/cart-service';
import { CartItem } from '../../../core/models/cart.model'; // المسار الجديد بعد التقسيم

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, RouterLink], // ضيف RouterLink عشان الزراير تشتغل
  templateUrl: './cart.html',
  styleUrl: './cart.css',
})
export class Cart implements OnInit {
  cartItems: CartItem[] = [];
  totalPrice: number = 0;
  private cartService = inject(CartService);
  private cdr = inject(ChangeDetectorRef)
cartCount: number = 0;
  ngOnInit() {
    // الاشتراك في السيرفس
    this.cartService.cartItems$.subscribe((items) => {
   this.cartItems = [...items];
      this.calculateTotal();
    this.cartCount = items.reduce((acc, item) => acc + item.quantity, 0);
    this.calculateTotal();
     this.cdr.detectChanges();
    });
  }

  calculateTotal() {
    this.totalPrice = this.cartItems.reduce((acc, item) => {
      // بما إننا عرفنا product_id كـ Product Object في الـ Interface
      const price = item.product_id?.price || 0; 
      return acc + (price * item.quantity);
    }, 0);
  }

  // زيادة الكمية
  increaseQty(item: CartItem) {
    // بنبعت الـ ID مباشرة للسيرفس (اللي بقت بتقبل Product | string)
    this.cartService.addToCart(item.product_id, 1);
  }

  // تقليل الكمية
  decreaseQty(item: CartItem) {
    this.cartService.decreaseQty(item.product_id._id);
  }


removeItem(item: CartItem) {
  const productId = item.product_id._id;
  
  // 1. تحديث "تفاؤلي" (اختياري لسرعة خرافية): امسحه من الشاشة فوراً قبل ما الرد ييجي
  this.cartItems = this.cartItems.filter(i => i.product_id._id !== productId);
  this.calculateTotal(); // حدث السعر فوراً

  // 2. نادى السيرفيس عشان تمسح من الداتابيز وترجع الستوك
  this.cartService.removeFromCart(productId);
}
}