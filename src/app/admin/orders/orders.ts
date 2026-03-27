import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { OrderService } from '../../core/services/order-service';
import { Order } from '../../core/models/order.model';

@Component({
  selector: 'app-orders',
  imports: [CommonModule, CurrencyPipe, DatePipe],
  templateUrl: './orders.html',
  styleUrl: './orders.css',
})
export class Orders implements OnInit {
  private orderService = inject(OrderService);
  private cdr = inject(ChangeDetectorRef)
  orders: Order[] = [];
  isLoading = true;

  ngOnInit(): void {
    this.loadOrders();
    this.cdr.detectChanges()
  }

  loadOrders() {
    this.orderService.getAllOrders().subscribe({
      next: (data) => {
        this.orders = data;
        this.isLoading = false;
          this.cdr.detectChanges()
      },
      error: (err) => console.error(err),
    });
  }

  // دالة تغيير الحالة
  updateStatus(orderId: string, newStatus: string) {
    this.orderService.updateOrderStatus(orderId, newStatus).subscribe({
      next: () => {
        alert('Status Updated! ✅');
        this.loadOrders(); // ريفرش للداتا
        this.cdr.detectChanges()
      },
      error: (err) => alert('Error updating status'),
    });
  }
}
