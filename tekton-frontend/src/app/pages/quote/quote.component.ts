import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ProductService } from '../../core/services/product.service';
import { QuoteCartService } from '../../core/services/quote-cart.service';
import { QuoteRequestService } from '../../core/services/quote-request.service';
import { TranslationService } from '../../core/services/translation.service';
import { TranslatePipe } from '../../core/pipes/translate.pipe';
import { EmptyStateComponent } from '../../shared/ui/empty-state/empty-state.component';

@Component({
  selector: 'app-quote',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, TranslatePipe, EmptyStateComponent],
  templateUrl: './quote.component.html',
  styleUrl: './quote.component.scss',
})
export class QuoteComponent {
  private readonly formBuilder = inject(FormBuilder);
  private readonly quoteRequestService = inject(QuoteRequestService);
  protected readonly productService = inject(ProductService);
  protected readonly quoteCart = inject(QuoteCartService);
  protected readonly translation = inject(TranslationService);

  protected readonly isSubmitting = signal(false);
  protected readonly isSubmitted = signal(false);

  protected readonly form = this.formBuilder.nonNullable.group({
    customerName: ['', [Validators.required]],
    phone: ['', [Validators.required]],
    email: [''],
    company: [''],
    message: [''],
  });

  protected submit(): void {
    if (this.form.invalid || this.quoteCart.isEmpty() || this.isSubmitting()) {
      this.form.markAllAsTouched();
      return;
    }

    this.isSubmitting.set(true);
    const value = this.form.getRawValue();

    this.quoteRequestService
      .create({
        customerName: value.customerName,
        phone: value.phone,
        email: value.email || undefined,
        company: value.company || undefined,
        message: value.message || undefined,
        items: this.quoteCart.lines().map((line) => ({
          productId: line.product.id,
          quantity: line.quantity,
          note: line.note,
        })),
      })
      .subscribe({
        next: () => {
          this.isSubmitting.set(false);
          this.isSubmitted.set(true);
          this.quoteCart.clear();
        },
        error: () => {
          this.isSubmitting.set(false);
        },
      });
  }
}
