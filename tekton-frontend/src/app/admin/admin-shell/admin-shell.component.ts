import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { ThemeService } from '../../core/services/theme.service';
import { TranslationService } from '../../core/services/translation.service';
import { TranslatePipe } from '../../core/pipes/translate.pipe';

@Component({
  selector: 'app-admin-shell',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, TranslatePipe],
  templateUrl: './admin-shell.component.html',
  styleUrl: './admin-shell.component.scss',
})
export class AdminShellComponent {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  protected readonly themeService = inject(ThemeService);
  protected readonly translation = inject(TranslationService);

  protected readonly session = this.authService.session;
  protected isSidebarOpen = false;

  protected readonly navItems = [
    { path: 'dashboard', labelKey: 'admin.nav.dashboard', icon: '📊' },
    { path: 'products', labelKey: 'admin.nav.products', icon: '📦' },
    { path: 'quote-requests', labelKey: 'admin.nav.quoteRequests', icon: '📝' },
    { path: 'contact-messages', labelKey: 'admin.nav.contactMessages', icon: '✉️' },
    { path: 'categories', labelKey: 'admin.nav.categories', icon: '🗂️' },
    { path: 'brands', labelKey: 'admin.nav.brands', icon: '🏷️' },
    { path: 'settings', labelKey: 'admin.nav.settings', icon: '⚙️' },
  ];

  protected toggleSidebar(): void {
    this.isSidebarOpen = !this.isSidebarOpen;
  }

  protected closeSidebar(): void {
    this.isSidebarOpen = false;
  }

  protected toggleTheme(): void {
    this.themeService.toggle();
  }

  protected toggleLanguage(): void {
    this.translation.toggle();
  }

  protected logout(): void {
    this.authService.logout();
    void this.router.navigateByUrl('/admin-login');
  }
}
