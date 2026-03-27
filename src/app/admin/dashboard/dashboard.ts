import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { OrderService } from '../../core/services/order-service';
import { Order } from '../../core/models/order.model';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
@Component({
  selector: 'app-dashboard',
  imports: [CurrencyPipe,RouterLink],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard {
private orderService = inject(OrderService);
  private cdr = inject(ChangeDetectorRef); // 2. حقن الـ cdr
  stats = {
    totalRevenue: 0,
    pendingOrders: 0,
    completedOrders: 0,
    totalOrders: 0
  };

  ngOnInit() {
    this.orderService.getAllOrders().subscribe(orders => {
      this.calculateStats(orders);
      this.cdr.detectChanges();
    });
  }

  calculateStats(orders: Order[]) {
    this.stats.totalOrders = orders.length;
    
    // الأوردرات اللي مستنية شحن
    this.stats.pendingOrders = orders.filter(o => o.status === 'pending').length;
    
    // الأوردرات اللي اتسلمت (المكسب الحقيقي)
    const completed = orders.filter(o => o.status === 'delivered');
    this.stats.completedOrders = completed.length;
    
    // إجمالي الفلوس (Revenue)
    this.stats.totalRevenue = completed.reduce((acc, curr) => acc + curr.total_amount, 0);
  }
}
