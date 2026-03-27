import { Routes } from '@angular/router';
import { AdminGuard } from './core/guards/admin-guard'; // تأكد من المسار

export const routes: Routes = [
  {
    path: '',
    loadChildren: () => import('./website/user-routing-module').then((m) => m.UserRoutingModule),
  },
  {
    path: 'admin',
    canActivate: [AdminGuard], // السطر ده هو "القفل" اللي هيمنعه ويرجعه للوجين
    loadChildren: () => import('./admin/admin-routing-module').then(m => m.AdminRoutingModule)
  }
];