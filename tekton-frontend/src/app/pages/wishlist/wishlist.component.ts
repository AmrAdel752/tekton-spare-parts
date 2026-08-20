import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { WishlistService } from '../../core/services/wishlist.service';
import { TranslatePipe } from '../../core/pipes/translate.pipe';
import { ProductCardComponent } from '../../shared/product-card/product-card.component';
import { EmptyStateComponent } from '../../shared/ui/empty-state/empty-state.component';

@Component({
  selector: 'app-wishlist',
  standalone: true,
  imports: [RouterLink, TranslatePipe, ProductCardComponent, EmptyStateComponent],
  templateUrl: './wishlist.component.html',
})
export class WishlistComponent {
  protected readonly wishlist = inject(WishlistService);
}
