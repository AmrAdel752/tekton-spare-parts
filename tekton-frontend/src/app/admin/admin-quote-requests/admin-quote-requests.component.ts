import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { QuoteRequest, QuoteStatus } from '../../core/models/quote-request.model';
import { QuoteRequestService } from '../../core/services/quote-request.service';
import { ToastService } from '../../core/services/toast.service';
import { TranslationService } from '../../core/services/translation.service';
import { TranslatePipe } from '../../core/pipes/translate.pipe';
import { EmptyStateComponent } from '../../shared/ui/empty-state/empty-state.component';
import { SkeletonComponent } from '../../shared/ui/skeleton/skeleton.component';

@Component({
  selector: 'app-admin-quote-requests',
  standalone: true,
  imports: [DatePipe, FormsModule, EmptyStateComponent, SkeletonComponent, TranslatePipe],
  templateUrl: './admin-quote-requests.component.html',
})
export class AdminQuoteRequestsComponent implements OnInit {
  private readonly quoteRequestService = inject(QuoteRequestService);
  private readonly toastService = inject(ToastService);
  private readonly translation = inject(TranslationService);

  protected readonly QuoteStatus = QuoteStatus;
  protected readonly statusOptions = [QuoteStatus.New, QuoteStatus.Contacted, QuoteStatus.Closed];
  protected readonly statusLabelKeys: Record<QuoteStatus, string> = {
    [QuoteStatus.New]: 'admin.quoteRequests.statusNew',
    [QuoteStatus.Contacted]: 'admin.quoteRequests.statusContacted',
    [QuoteStatus.Closed]: 'admin.quoteRequests.statusClosed',
  };

  protected readonly requests = signal<QuoteRequest[]>([]);
  protected readonly isLoading = signal(true);
  protected readonly expandedId = signal<number | null>(null);
  protected filterStatus: QuoteStatus | null = null;

  ngOnInit(): void {
    this.load();
  }

  protected load(): void {
    this.isLoading.set(true);
    this.quoteRequestService.getAll(this.filterStatus ?? undefined).subscribe({
      next: (requests) => {
        this.requests.set(requests);
        this.isLoading.set(false);
      },
      error: () => this.isLoading.set(false),
    });
  }

  protected toggleExpand(id: number): void {
    this.expandedId.update((current) => (current === id ? null : id));
  }

  protected updateStatus(request: QuoteRequest, status: QuoteStatus): void {
    this.quoteRequestService.updateStatus(request.id, status).subscribe({
      next: () => {
        this.requests.update((current) =>
          current.map((item) => (item.id === request.id ? { ...item, status } : item)),
        );
        this.toastService.success(this.translation.t('admin.quoteRequests.toastStatusUpdated'));
      },
    });
  }

  protected deleteRequest(request: QuoteRequest): void {
    if (typeof window !== 'undefined' && !window.confirm(this.translation.t('admin.quoteRequests.confirmDelete'))) {
      return;
    }

    this.quoteRequestService.delete(request.id).subscribe({
      next: () => {
        this.requests.update((current) => current.filter((item) => item.id !== request.id));
        this.toastService.success(this.translation.t('admin.quoteRequests.toastDeleted'));
      },
    });
  }
}
