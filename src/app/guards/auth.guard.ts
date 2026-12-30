import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { ToastService } from '../services/toast.service';

export const authGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const toast = inject(ToastService);

  if (auth.isAuthenticated()) {
    return true;
  }
  toast.info('Please log in to access this page.');
  return router.createUrlTree(['/login']);
};

export const adminGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const toast = inject(ToastService);

  if (!auth.isAuthenticated()) {
    toast.info('Please log in with an admin account.');
    return router.createUrlTree(['/login']);
  }
  if (!auth.isAdmin()) {
    toast.error('Admin privileges are required to view the dashboard.');
    return router.createUrlTree(['/']);
  }
  return true;
};
