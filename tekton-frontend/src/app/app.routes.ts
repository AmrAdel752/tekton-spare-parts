import { Routes } from '@angular/router';
import { adminGuard } from './core/guards/admin.guard';
import { HomeComponent } from './pages/home/home.component';

export const routes: Routes = [
  { path: '', component: HomeComponent, title: 'TEKTON — Genuine Auto Spare Parts' },
  {
    path: 'about',
    loadComponent: () => import('./pages/about/about.component').then((m) => m.AboutComponent),
    title: 'About Us — TEKTON',
  },
  {
    path: 'products',
    loadComponent: () => import('./pages/products/products.component').then((m) => m.ProductsComponent),
    title: 'Products — TEKTON',
  },
  {
    path: 'products/:id',
    loadComponent: () =>
      import('./pages/product-details/product-details.component').then((m) => m.ProductDetailsComponent),
    title: 'Product Details — TEKTON',
  },
  {
    path: 'offers',
    loadComponent: () => import('./pages/offers/offers.component').then((m) => m.OffersComponent),
    title: 'Offers — TEKTON',
  },
  {
    path: 'contact',
    loadComponent: () => import('./pages/contact/contact.component').then((m) => m.ContactComponent),
    title: 'Contact Us — TEKTON',
  },
  {
    path: 'quote',
    loadComponent: () => import('./pages/quote/quote.component').then((m) => m.QuoteComponent),
    title: 'Quote Cart — TEKTON',
  },
  {
    path: 'wishlist',
    loadComponent: () => import('./pages/wishlist/wishlist.component').then((m) => m.WishlistComponent),
    title: 'Wishlist — TEKTON',
  },
  {
    path: 'compare',
    loadComponent: () => import('./pages/compare/compare.component').then((m) => m.CompareComponent),
    title: 'Compare Products — TEKTON',
  },
  {
    path: 'admin-login',
    loadComponent: () => import('./admin/admin-login/admin-login.component').then((m) => m.AdminLoginComponent),
    title: 'Admin Login — TEKTON',
  },
  {
    path: 'admin',
    loadComponent: () => import('./admin/admin-shell/admin-shell.component').then((m) => m.AdminShellComponent),
    canActivate: [adminGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        loadComponent: () => import('./admin/admin-home/admin-home.component').then((m) => m.AdminHomeComponent),
      },
      {
        path: 'products',
        loadComponent: () =>
          import('./admin/admin-products/admin-products.component').then((m) => m.AdminProductsComponent),
      },
      {
        path: 'quote-requests',
        loadComponent: () =>
          import('./admin/admin-quote-requests/admin-quote-requests.component').then(
            (m) => m.AdminQuoteRequestsComponent,
          ),
      },
      {
        path: 'contact-messages',
        loadComponent: () =>
          import('./admin/admin-contact-messages/admin-contact-messages.component').then(
            (m) => m.AdminContactMessagesComponent,
          ),
      },
      {
        path: 'categories',
        loadComponent: () =>
          import('./admin/admin-categories/admin-categories.component').then((m) => m.AdminCategoriesComponent),
      },
      {
        path: 'brands',
        loadComponent: () =>
          import('./admin/admin-brands/admin-brands.component').then((m) => m.AdminBrandsComponent),
      },
      {
        path: 'settings',
        loadComponent: () =>
          import('./admin/admin-settings/admin-settings.component').then((m) => m.AdminSettingsComponent),
      },
    ],
  },
  { path: 'admin-dashboard', redirectTo: 'admin/dashboard' },
  { path: 'admin-products', redirectTo: 'admin/products' },
  {
    path: '404',
    loadComponent: () => import('./pages/not-found/not-found.component').then((m) => m.NotFoundComponent),
    title: 'Page Not Found — TEKTON',
  },
  {
    path: '**',
    loadComponent: () => import('./pages/not-found/not-found.component').then((m) => m.NotFoundComponent),
    title: 'Page Not Found — TEKTON',
  },
];
