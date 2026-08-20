import { Component, EventEmitter, Input, Output, computed, signal } from '@angular/core';

@Component({
  selector: 'app-pagination',
  standalone: true,
  templateUrl: './pagination.component.html',
})
export class PaginationComponent {
  @Input() set page(value: number) {
    this.pageSignal.set(value);
  }
  @Input() set totalPages(value: number) {
    this.totalPagesSignal.set(value);
  }
  @Output() pageChange = new EventEmitter<number>();

  protected readonly pageSignal = signal(1);
  protected readonly totalPagesSignal = signal(1);

  protected readonly visiblePages = computed(() => {
    const total = this.totalPagesSignal();
    const current = this.pageSignal();
    const range: number[] = [];
    const start = Math.max(1, current - 2);
    const end = Math.min(total, current + 2);

    for (let page = start; page <= end; page++) {
      range.push(page);
    }

    return range;
  });

  protected goTo(page: number): void {
    if (page < 1 || page > this.totalPagesSignal() || page === this.pageSignal()) {
      return;
    }
    this.pageChange.emit(page);
  }
}
