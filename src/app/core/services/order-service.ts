import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Order, OrderRequest, OrderResponse } from '../models/order.model';

@Injectable({
  providedIn: 'root',
})
export class OrderService {
  private http = inject(HttpClient);
  private readonly API_URL = 'http://localhost:3000/api/orders';

  // 1. جلب طلبات المستخدم الحالي (للـ Client)
  getUserOrders(): Observable<Order[]> {
    return this.http.get<Order[]>(`${this.API_URL}/my-orders`);
  }

  // 2. إنشاء أوردر جديد (Checkout)
  placeOrder(orderData: OrderRequest): Observable<OrderResponse> {
    return this.http.post<OrderResponse>(`${this.API_URL}/checkout`, orderData);
  }

  // 3. ✅ جلب كل الطلبات (للـ Admin) - غيرنا النوع لـ Order[]
  getAllOrders(): Observable<Order[]> {
    // تأكد إن الـ Route في الباك إند هو GET /api/orders/all أو حسب ما إنت مسميه
    return this.http.get<Order[]>(`${this.API_URL}/admin/all`);
  }

  // 4. ✅ تحديث حالة الطلب (Admin Only) - الدالة اللي كانت ناقصة
  updateOrderStatus(
    orderId: string,
    status: string,
  ): Observable<{ success: boolean; order: Order }> {
    // بيبعت PUT request لـ /api/orders/status/:id ومعه الـ body فيه الـ status
    return this.http.put<{ success: boolean; order: Order }>(`${this.API_URL}/admin/update/${orderId}`, {
      status,
    });
  }
}
