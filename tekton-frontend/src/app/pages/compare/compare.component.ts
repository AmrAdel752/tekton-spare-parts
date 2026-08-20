import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CompareService } from '../../core/services/compare.service';
import { ProductService } from '../../core/services/product.service';
import { QuoteCartService } from '../../core/services/quote-cart.service';
import { TranslationService } from '../../core/services/translation.service';
import { TranslatePipe } from '../../core/pipes/translate.pipe';
import { EmptyStateComponent } from '../../shared/ui/empty-state/empty-state.component';

@Component({
  selector: 'app-compare',
  standalone: true,
  imports: [RouterLink, TranslatePipe, EmptyStateComponent],
  templateUrl: './compare.component.html',
})
export class CompareComponent {
  protected readonly compare = inject(CompareService);
  protected readonly productService = inject(ProductService);
  protected readonly quoteCart = inject(QuoteCartService);
  protected readonly translation = inject(TranslationService);

  protected readonly specKeys = computed(() => {
    const keys = new Set<string>();
    for (const product of this.compare.items()) {
      for (const spec of product.specifications) {
        keys.add(spec.key);
      }
    }
    return Array.from(keys);
  });

  protected specValue(productId: number, key: string): string {
    const product = this.compare.items().find((item) => item.id === productId);
    return product?.specifications.find((spec) => spec.key === key)?.value ?? '—';
  }
}
