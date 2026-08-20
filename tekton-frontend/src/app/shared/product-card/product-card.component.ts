import { Component, Input, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Product } from '../../core/models/product.model';
import { ProductService } from '../../core/services/product.service';
import { QuoteCartService } from '../../core/services/quote-cart.service';
import { WishlistService } from '../../core/services/wishlist.service';
import { ToastService } from '../../core/services/toast.service';
import { TranslationService } from '../../core/services/translation.service';
import { TranslatePipe } from '../../core/pipes/translate.pipe';

@Component({
  selector: 'app-product-card',
  standalone: true,
  imports: [RouterLink, TranslatePipe],
  templateUrl: './product-card.component.html',
  styleUrl: './product-card.component.scss',
})
export class ProductCardComponent {
  @Input({ required: true }) product!: Product;
  @Input() compact = false;
  @Input() listing = false;

  private readonly productService = inject(ProductService);
  private readonly toastService = inject(ToastService);
  protected readonly quoteCart = inject(QuoteCartService);
  protected readonly wishlist = inject(WishlistService);
  protected readonly translation = inject(TranslationService);

  protected get primaryImage(): string {
    return this.productService.getPrimaryImage(this.product);
  }

  protected get displayName(): string {
    return this.productService.displayName(this.product, this.translation.lang());
  }

  protected get displayDescription(): string {
    return this.productService.displayDescription(this.product, this.translation.lang());
  }

  protected addToQuote(event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    this.quoteCart.add(this.product);
    this.toastService.success(this.translation.t('common.addedToQuote'));
  }

  protected toggleWishlist(event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    this.wishlist.toggle(this.product);
  }
}
