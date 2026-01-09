import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';
import { roleGuard } from './guards/role.guard';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./components/home/home.component').then(m => m.HomeComponent)
  },
  {
    path: 'login',
    loadComponent: () => import('./components/auth/login/login.component').then(m => m.LoginComponent)
  },
  {
    path: 'register',
    loadComponent: () => import('./components/auth/register/register.component').then(m => m.RegisterComponent)
  },
  {
    path: 'properties',
    loadComponent: () => import('./components/property/property-list/property-list.component').then(m => m.PropertyListComponent)
  },
  {
    path: 'properties/:id',
    loadComponent: () => import('./components/property/property-details/property-details.component').then(m => m.PropertyDetailsComponent)
  },
  {
    path: 'properties/:id/book',
    loadComponent: () => import('./components/booking/booking-request/booking-request.component').then(m => m.BookingRequestComponent),
    canActivate: [authGuard, roleGuard],
    data: { roles: ['tenant'] }
  },
  {
    path: 'owner/dashboard',
    loadComponent: () => import('./components/owner/owner-dashboard/owner-dashboard.component').then(m => m.OwnerDashboardComponent),
    canActivate: [authGuard, roleGuard],
    data: { roles: ['owner'] }
  },
  {
    path: 'tenant/bookings',
    loadComponent: () => import('./components/tenant/tenant-bookings/tenant-bookings.component').then(m => m.TenantBookingsComponent),
    canActivate: [authGuard, roleGuard],
    data: { roles: ['tenant'] }
  },
  {
    path: 'admin/dashboard',
    loadComponent: () => import('./components/admin/admin-dashboard/admin-dashboard.component').then(m => m.AdminDashboardComponent),
    canActivate: [authGuard, roleGuard],
    data: { roles: ['admin'] }
  },
  {
    path: 'unauthorized',
    loadComponent: () => import('./components/unauthorized/unauthorized.component').then(m => m.UnauthorizedComponent)
  },
  {
    path: '**',
    redirectTo: ''
  }
];
