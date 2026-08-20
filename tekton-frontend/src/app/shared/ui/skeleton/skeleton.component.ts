import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-skeleton',
  standalone: true,
  template: `
    <span
      class="block animate-pulse rounded-[var(--radius,10px)] bg-[var(--app-card-bg-strong)]"
      [style.width]="width"
      [style.height]="height"
    ></span>
  `,
})
export class SkeletonComponent {
  @Input() width = '100%';
  @Input() height = '1rem';
}
