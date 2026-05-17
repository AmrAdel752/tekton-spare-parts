import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AdminService } from '../services/admin.service';

export const adminGuard: CanActivateFn = (_route, state) => {
  const adminService = inject(AdminService);
  const router = inject(Router);

  if (adminService.isAdmin()) {
    return true;
  }

  return router.createUrlTree(['/admin-login'], {
    queryParams: { returnUrl: state.url },
  });
};
