import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-admin-shell',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './admin-shell.component.html',
  styleUrl: './admin-shell.component.scss',
})
export class AdminShellComponent {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly session = this.authService.session;
  protected isSidebarOpen = false;

  protected readonly navItems = [
    { path: 'dashboard', label: 'Dashboard', icon: '📊' },
    { path: 'products', label: 'Products', icon: '📦' },
    { path: 'quote-requests', label: 'Quote Requests', icon: '📝' },
    { path: 'contact-messages', label: 'Contact Messages', icon: '✉️' },
    { path: 'categories', label: 'Categories', icon: '🗂️' },
    { path: 'brands', label: 'Brands', icon: '🏷️' },
    { path: 'settings', label: 'Settings', icon: '⚙️' },
  ];

  protected toggleSidebar(): void {
    this.isSidebarOpen = !this.isSidebarOpen;
  }

  protected closeSidebar(): void {
    this.isSidebarOpen = false;
  }

  protected logout(): void {
    this.authService.logout();
    void this.router.navigateByUrl('/admin-login');
  }
}
