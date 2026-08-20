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
    { name: 'Karim S.', role: 'Workshop Owner', quote: 'TEKTON is our first call for genuine parts — fast quotes and the fitment is always spot on.' },
    { name: 'Nour A.', role: 'Fleet Manager', quote: 'Reliable stock and a sales team that actually knows the part numbers. Big time saver.' },
    { name: 'Youssef M.', role: 'Garage Technician', quote: 'The catalog is easy to search and the WhatsApp line gets us answers in minutes.' },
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
