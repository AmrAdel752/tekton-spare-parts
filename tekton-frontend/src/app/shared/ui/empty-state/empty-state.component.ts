import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-empty-state',
  standalone: true,
  template: `
    <div class="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-[var(--app-border)] px-6 py-14 text-center">
      <span class="text-4xl" aria-hidden="true">{{ icon }}</span>
      <p class="m-0 text-lg font-semibold text-[var(--app-text)]">{{ title }}</p>
      @if (subtitle) {
        <p class="m-0 max-w-sm text-sm text-[var(--app-text-soft)]">{{ subtitle }}</p>
      }
      <ng-content></ng-content>
    </div>
  `,
})
export class EmptyStateComponent {
  @Input() icon = '📦';
  @Input() title = '';
  @Input() subtitle = '';
}
