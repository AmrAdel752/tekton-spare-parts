import { Component, HostListener, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { QuoteCartService } from '../../core/services/quote-cart.service';
import { WishlistService } from '../../core/services/wishlist.service';
import { ThemeService } from '../../core/services/theme.service';
import { TranslationService } from '../../core/services/translation.service';
import { TranslatePipe } from '../../core/pipes/translate.pipe';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, TranslatePipe, FormsModule],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.scss',
})
export class NavbarComponent implements OnInit {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly quoteCart = inject(QuoteCartService);
  protected readonly wishlist = inject(WishlistService);
  protected readonly theme = inject(ThemeService);
  protected readonly translation = inject(TranslationService);

  public isMobileMenuOpen = false;
  public isSearchOpen = false;
  public searchTerm = '';

  public ngOnInit(): void {
    // theme + language are initialized by their own services.
  }

  public get isAdminLoggedIn(): boolean {
    return this.authService.isAdmin();
  }

  public toggleMobileMenu(): void {
    this.isMobileMenuOpen = !this.isMobileMenuOpen;
  }

  public closeMobileMenu(): void {
    this.isMobileMenuOpen = false;
  }

  public toggleSearch(): void {
    this.isSearchOpen = !this.isSearchOpen;
  }

  public submitSearch(): void {
    const term = this.searchTerm.trim();
    this.isSearchOpen = false;
    this.closeMobileMenu();
    void this.router.navigate(['/products'], term ? { queryParams: { search: term } } : {});
    this.searchTerm = '';
  }

  public toggleLanguage(): void {
    this.translation.toggle();
  }

  public toggleTheme(): void {
    this.theme.toggle();
  }

  public logoutAdmin(): void {
    this.authService.logout();
    this.closeMobileMenu();
    void this.router.navigateByUrl('/');
  }

  @HostListener('window:resize')
  public onWindowResize(): void {
    if (typeof window !== 'undefined' && window.innerWidth > 980) {
      this.isMobileMenuOpen = false;
    }
  }
}
