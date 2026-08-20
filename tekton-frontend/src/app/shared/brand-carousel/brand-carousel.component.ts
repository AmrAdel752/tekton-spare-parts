import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { Brand } from '../../core/models/brand.model';
import { BrandService } from '../../core/services/brand.service';
import { ProductService } from '../../core/services/product.service';

@Component({
  selector: 'app-brand-carousel',
  standalone: true,
  templateUrl: './brand-carousel.component.html',
  styleUrl: './brand-carousel.component.scss',
})
export class BrandCarouselComponent implements OnInit {
  private readonly brandService = inject(BrandService);
  protected readonly productService = inject(ProductService);

  protected readonly brands = signal<Brand[]>([]);
  protected readonly loopedBrands = computed(() => [...this.brands(), ...this.brands()]);

  ngOnInit(): void {
    this.brandService.getAll().subscribe({
      next: (brands) => this.brands.set(brands),
      error: () => this.brands.set([]),
    });
  }
}
