import { Component, OnInit, signal } from '@angular/core';
import { Product } from '../../core/models/product.model';
import { ProductService } from '../../core/services/product.service';
import { ProductCardComponent } from '../../shared/product-card/product-card.component';
import { SectionTitleComponent } from '../../shared/section-title/section-title.component';

@Component({
  selector: 'app-offers',
  standalone: true,
  imports: [ProductCardComponent, SectionTitleComponent],
  templateUrl: './offers.component.html',
  styleUrl: './offers.component.scss',
})
export class OffersComponent implements OnInit {
  protected readonly offers = signal<Product[]>([]);
  protected readonly isLoading = signal(true);
  protected readonly hasError = signal(false);

  constructor(private readonly productService: ProductService) {}

  ngOnInit(): void {
    this.productService.getOffers().subscribe({
      next: (products) => {
        this.offers.set(products.filter((product) => product.isOnOffer));
        this.isLoading.set(false);
      },
      error: () => {
        this.hasError.set(true);
        this.isLoading.set(false);
      },
    });
  }
}
