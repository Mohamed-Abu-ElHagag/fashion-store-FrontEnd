import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProductService } from '../../../core/services/product-service';

import { FormsModule } from '@angular/forms';
import { CartService } from '../../../core/services/cart-service';
import { Category, Product } from '../../../core/models/product.model';

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [CommonModule, FormsModule,],
  templateUrl: './products.html',
  styleUrl: './products.css',
})
export class Products implements OnInit {
private productService = inject(ProductService);
private cartService = inject(CartService);
  private cdr = inject(ChangeDetectorRef);
  products: Product[] = [];
  searchKeyword: string = '';
  selectedCategory: string = '';
  isLoading: boolean = true;
categories: Category[] = [];
ngOnInit(): void {
  this.loadCategories();
  this.loadProducts();

  // 🔥 السحر هنا: أي تغيير في السلة هيخلي المنتجات تتحدث فوراً بالستوك الجديد
  this.cartService.cartItems$.subscribe(() => {
    this.loadProducts(); 
   this.cdr.detectChanges();
  });
}
loadCategories(): void {
  // هتحتاج تضيف Method في الـ ProductService تجيب getAllCategories
  this.productService.getCategories().subscribe(data => {
    this.categories = data;
    this.cdr.detectChanges();
  });
}
// دالة الفلترة التي ستناديها من الـ HTML
filterByCategory(category: string): void {
  this.selectedCategory = category;
  this.loadProducts(); // استدعاء المنتجات بناءً على الفئة الجديدة
}

// تعديل دالة التحميل للتأكد من إرسال البارامترات
loadProducts(): void {
  this.isLoading = true;
  // نمرر الـ selectedCategory والـ searchKeyword للسيرفيس
  this.productService.getProducts(this.selectedCategory, this.searchKeyword).subscribe({
    next: (data) => {
      this.products = data.products;
      this.isLoading = false;
      this.cdr.detectChanges();
    },
    error: (err) => {
      console.error(err);
      this.isLoading = false;
      this.cdr.detectChanges();
    }
  });
}

  // دالة البحث (تنادي على الـ API عند تغيير المدخلات)
  onSearch(): void {
    this.loadProducts();
    this.cdr.detectChanges();
  }
  addToCart(product: Product) {
  this.cartService.addToCart(product);
   this.cdr.detectChanges();
}
}
