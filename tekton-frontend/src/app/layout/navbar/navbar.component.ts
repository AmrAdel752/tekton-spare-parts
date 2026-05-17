import { Component, HostListener, OnInit } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AdminService } from '../../core/services/admin.service';

type ThemeMode = 'dark' | 'light';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.scss',
})
export class NavbarComponent implements OnInit {
  public isMobileMenuOpen = false;
  public currentTheme: ThemeMode = 'dark';
  private readonly themeStorageKey = 'tekton-theme';
  private readonly adminService: AdminService;
  private readonly router: Router;

  constructor(adminService: AdminService, router: Router) {
    this.adminService = adminService;
    this.router = router;
  }

  public ngOnInit(): void {
    this.initializeTheme();
  }

  public get isAdminLoggedIn(): boolean {
    return this.adminService.isAdmin();
  }

  public toggleMobileMenu(): void {
    this.isMobileMenuOpen = !this.isMobileMenuOpen;
  }

  public toggleTheme(): void {
    const nextTheme: ThemeMode = this.currentTheme === 'dark' ? 'light' : 'dark';
    this.applyTheme(nextTheme, true);
  }

  public closeMobileMenu(): void {
    this.isMobileMenuOpen = false;
  }

  public logoutAdmin(): void {
    this.adminService.logout();
    this.closeMobileMenu();
    void this.router.navigateByUrl('/');
  }

  @HostListener('window:resize')
  public onWindowResize(): void {
    if (typeof window !== 'undefined' && window.innerWidth > 980) {
      this.isMobileMenuOpen = false;
    }
  }

  private initializeTheme(): void {
    if (typeof window === 'undefined' || typeof document === 'undefined') {
      return;
    }

    const storedTheme = window.localStorage.getItem(this.themeStorageKey);

    if (storedTheme === 'dark' || storedTheme === 'light') {
      this.applyTheme(storedTheme, false);
      return;
    }

    const prefersLightTheme = window.matchMedia?.('(prefers-color-scheme: light)').matches ?? false;
    this.applyTheme(prefersLightTheme ? 'light' : 'dark', false);
  }

  private applyTheme(theme: ThemeMode, persist: boolean): void {
    if (typeof document === 'undefined') {
      return;
    }

    this.currentTheme = theme;
    document.documentElement.setAttribute('data-theme', theme);

    if (persist && typeof window !== 'undefined') {
      window.localStorage.setItem(this.themeStorageKey, theme);
    }
  }
}
