import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { TranslationService } from '../../core/services/translation.service';
import { TranslatePipe } from '../../core/pipes/translate.pipe';

@Component({
  selector: 'app-admin-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, TranslatePipe],
  templateUrl: './admin-login.component.html',
  styleUrl: './admin-login.component.scss',
})
export class AdminLoginComponent {
  private readonly translation = inject(TranslationService);

  protected username = '';
  protected password = '';
  protected errorMessage = '';
  protected isSubmitting = false;

  constructor(
    private readonly authService: AuthService,
    private readonly router: Router,
    private readonly route: ActivatedRoute,
  ) {}

  protected onSubmit(): void {
    if (this.isSubmitting) {
      return;
    }

    if (!this.username.trim() || !this.password.trim()) {
      this.errorMessage = this.translation.t('admin.login.missingFields');
      return;
    }

    this.errorMessage = '';
    this.isSubmitting = true;

    this.authService.login(this.username.trim(), this.password).subscribe({
      next: () => {
        this.isSubmitting = false;
        const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
        void this.router.navigateByUrl(returnUrl || '/admin/dashboard');
      },
      error: () => {
        this.isSubmitting = false;
        this.errorMessage = this.translation.t('admin.login.invalidCredentials');
      },
    });
  }
}
