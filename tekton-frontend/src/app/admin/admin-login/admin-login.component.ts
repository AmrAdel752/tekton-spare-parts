import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AdminService } from '../../core/services/admin.service';

@Component({
  selector: 'app-admin-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './admin-login.component.html',
  styleUrl: './admin-login.component.scss',
})
export class AdminLoginComponent {
  protected adminKey = '';
  protected errorMessage = '';
  protected isSubmitting = false;

  constructor(
    private readonly adminService: AdminService,
    private readonly router: Router,
    private readonly route: ActivatedRoute,
  ) {}

  protected onSubmit(): void {
    if (this.isSubmitting) {
      return;
    }

    const normalizedKey = this.adminKey.trim();
    if (!normalizedKey) {
      this.errorMessage = 'Please enter admin key.';
      return;
    }

    this.errorMessage = '';
    this.isSubmitting = true;

    const isLoggedIn = this.adminService.login(normalizedKey);
    this.isSubmitting = false;

    if (!isLoggedIn) {
      this.errorMessage = 'Invalid admin key.';
      return;
    }

    const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
    void this.router.navigateByUrl(returnUrl || '/admin-dashboard');
  }
}
