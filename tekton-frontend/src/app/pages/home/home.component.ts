import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Product } from '../../core/models/product.model';
import { ProductService } from '../../core/services/product.service';
import { TranslatePipe } from '../../core/pipes/translate.pipe';
import { ProductCardComponent } from '../../shared/product-card/product-card.component';
import { BrandCarouselComponent } from '../../shared/brand-carousel/brand-carousel.component';
import { SkeletonComponent } from '../../shared/ui/skeleton/skeleton.component';
import { EmptyStateComponent } from '../../shared/ui/empty-state/empty-state.component';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    ProductCardComponent,
    BrandCarouselComponent,
    TranslatePipe,
    SkeletonComponent,
    EmptyStateComponent,
  ],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss',
})
export class HomeComponent implements OnInit {
  private readonly productService = inject(ProductService);

  protected readonly featuredProducts = signal<Product[]>([]);
  protected readonly isLoading = signal(true);
  protected readonly hasError = signal(false);

  protected readonly stats = [
    { value: '2,500+', key: 'hero.statsProducts' },
    { value: '10+', key: 'hero.statsBrands' },
    { value: '12', key: 'hero.statsYears' },
    { value: '800+', key: 'hero.statsClients' },
  ];

  protected readonly testimonials = [
    { nameKey: 'home.testimonial1Name', roleKey: 'home.testimonial1Role', quoteKey: 'home.testimonial1Quote' },
    { nameKey: 'home.testimonial2Name', roleKey: 'home.testimonial2Role', quoteKey: 'home.testimonial2Quote' },
    { nameKey: 'home.testimonial3Name', roleKey: 'home.testimonial3Role', quoteKey: 'home.testimonial3Quote' },
  ];

  ngOnInit(): void {
    this.productService.getFeaturedProducts().subscribe({
      next: (products) => {
        this.featuredProducts.set(products);
        this.isLoading.set(false);
      },
      error: () => {
        this.hasError.set(true);
        this.isLoading.set(false);
      },
    });
  }
}
