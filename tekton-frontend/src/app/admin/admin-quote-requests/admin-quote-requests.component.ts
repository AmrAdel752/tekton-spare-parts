import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { QuoteRequest, QuoteStatus, quoteStatusLabels } from '../../core/models/quote-request.model';
import { QuoteRequestService } from '../../core/services/quote-request.service';
import { ToastService } from '../../core/services/toast.service';
import { EmptyStateComponent } from '../../shared/ui/empty-state/empty-state.component';
import { SkeletonComponent } from '../../shared/ui/skeleton/skeleton.component';

@Component({
  selector: 'app-admin-quote-requests',
  standalone: true,
  imports: [DatePipe, FormsModule, EmptyStateComponent, SkeletonComponent],
  templateUrl: './admin-quote-requests.component.html',
})
export class AdminQuoteRequestsComponent implements OnInit {
  private readonly quoteRequestService = inject(QuoteRequestService);
  private readonly toastService = inject(ToastService);

  protected readonly QuoteStatus = QuoteStatus;
  protected readonly statusLabels = quoteStatusLabels;
  protected readonly statusOptions = [QuoteStatus.New, QuoteStatus.Contacted, QuoteStatus.Closed];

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
        this.toastService.success('Status updated.');
      },
    });
  }

  protected deleteRequest(request: QuoteRequest): void {
    if (typeof window !== 'undefined' && !window.confirm('Delete this quote request?')) {
      return;
    }

    this.quoteRequestService.delete(request.id).subscribe({
      next: () => {
        this.requests.update((current) => current.filter((item) => item.id !== request.id));
        this.toastService.success('Quote request deleted.');
      },
    });
  }
}
