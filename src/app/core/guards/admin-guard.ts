import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { jwtDecode } from 'jwt-decode';

export const AdminGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);
  const token = localStorage.getItem('token');

  if (token) {
    try {
      const decoded: any = jwtDecode(token);
      // الباك-إند عندك بيبعت الـ role في الـ payload بتاع التوكن
      if (decoded.role === 'admin' || decoded.role === 'Admin') return true;
    } catch (e) {
      console.error('Invalid Token');
    }
  }
  return router.createUrlTree(['/login']);
};