import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { UserLayout } from './user-layout/user-layout';
import { AuthGuard } from '../core/guards/auth-guard'; // تأكد من المسار

const routes: Routes = [
  {
    path: '',
    component: UserLayout,
    children: [
      {
        path: '',
        loadComponent: () => import('./pages/home/home').then((c) => c.Home),
      },
      {
        path: 'shop',
        loadComponent: () => import('./pages/products/products').then((c) => c.Products),
      },
      {
        path: 'order-success',
        loadComponent: () => import('./pages/order-success/order-success').then((c) => c.OrderSuccess),
      },
      {
        path: 'cart',
        loadComponent: () => import('./pages/cart/cart').then((c) => c.Cart),
      },
     {
        path: 'checkout',
        canActivate: [AuthGuard], // هيطرده للوجين لو مش مسجل
        loadComponent: () => import('./pages/checkout/checkout').then((c) => c.Checkout),
      },
      {
        path: 'register',
        loadComponent: () => import('./auth/register/register').then((c) => c.Register),
      },
      {
        path: 'login',
        loadComponent: () => import('./auth/login/login').then((c) => c.Login),
      },
      {
        path: 'product/:slug', // تعديل من :id لـ :slug عشان يطابق الباك-إند
        loadComponent: () =>
          import('./pages/product-details/product-details').then((c) => c.ProductDetails),
      },
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class UserRoutingModule {}