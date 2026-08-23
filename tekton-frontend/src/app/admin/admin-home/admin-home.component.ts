import { DatePipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DashboardSummary } from '../../core/models/auth.model';
import { DashboardService } from '../../core/services/dashboard.service';
import { SkeletonComponent } from '../../shared/ui/skeleton/skeleton.component';
import { TranslatePipe } from '../../core/pipes/translate.pipe';

@Component({
  selector: 'app-admin-home',
  standalone: true,
  imports: [RouterLink, SkeletonComponent, DatePipe, TranslatePipe],
  templateUrl: './admin-home.component.html',
})
export class AdminHomeComponent implements OnInit {
  private readonly dashboardService = inject(DashboardService);

  protected readonly summary = signal<DashboardSummary | null>(null);
  protected readonly isLoading = signal(true);

  protected readonly maxMonthlyCount = computed(() => {
    const months = this.summary()?.quoteRequestsByMonth ?? [];
    return Math.max(1, ...months.map((month) => month.count));
  });

  protected readonly maxRequestCount = computed(() => {
    const products = this.summary()?.mostRequestedProducts ?? [];
    return Math.max(1, ...products.map((product) => product.requestCount));
  });

  ngOnInit(): void {
    this.dashboardService.getSummary().subscribe({
      next: (summary) => {
        this.summary.set(summary);
        this.isLoading.set(false);
      },
      error: () => this.isLoading.set(false),
    });
  }

  protected barHeight(count: number, max: number): string {
    return `${Math.max(6, Math.round((count / max) * 100))}%`;
  }
}
