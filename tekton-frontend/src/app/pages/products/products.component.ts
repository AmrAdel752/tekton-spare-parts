import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { forkJoin } from 'rxjs';
import { Brand } from '../../core/models/brand.model';
import { Category } from '../../core/models/category.model';
import { Product } from '../../core/models/product.model';
import { BrandService } from '../../core/services/brand.service';
import { CategoryService } from '../../core/services/category.service';
import { ProductService } from '../../core/services/product.service';
import { TranslatePipe } from '../../core/pipes/translate.pipe';
import { ProductCardComponent } from '../../shared/product-card/product-card.component';
import { SectionTitleComponent } from '../../shared/section-title/section-title.component';
import { SkeletonComponent } from '../../shared/ui/skeleton/skeleton.component';
import { EmptyStateComponent } from '../../shared/ui/empty-state/empty-state.component';
import { PaginationComponent } from '../../shared/ui/pagination/pagination.component';

type SortOption = 'newest' | 'oldest' | 'name';

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [
    ProductCardComponent,
    SectionTitleComponent,
    FormsModule,
    TranslatePipe,
    SkeletonComponent,
    EmptyStateComponent,
    PaginationComponent,
  ],
  templateUrl: './products.component.html',
  styleUrl: './products.component.scss',
})
export class ProductsComponent implements OnInit {
  private readonly productService = inject(ProductService);
  private readonly categoryService = inject(CategoryService);
  private readonly brandService = inject(BrandService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  protected readonly products = signal<Product[]>([]);
  protected readonly categories = signal<Category[]>([]);
  protected readonly brands = signal<Brand[]>([]);
  protected readonly carModels = signal<string[]>([]);

  protected readonly totalCount = signal(0);
  protected readonly totalPages = signal(1);
  protected readonly page = signal(1);

  protected searchTerm = '';
  protected selectedCategoryId: number | null = null;
  protected selectedBrandId: number | null = null;
  protected selectedCarModel = '';
  protected sort: SortOption = 'newest';

  protected readonly isLoading = signal(true);
  protected readonly hasError = signal(false);
  protected readonly isFiltersOpen = signal(false);

  ngOnInit(): void {
    const query = this.route.snapshot.queryParamMap;
    this.searchTerm = query.get('search') ?? '';
    this.selectedCategoryId = query.get('categoryId') ? Number(query.get('categoryId')) : null;
    this.selectedCarModel = query.get('carModel') ?? '';
    this.page.set(query.get('page') ? Number(query.get('page')) : 1);

    forkJoin({
      categories: this.categoryService.getAll(),
      brands: this.brandService.getAll(),
      carModels: this.productService.getCarModels(),
    }).subscribe({
      next: ({ categories, brands, carModels }) => {
        this.categories.set(categories);
        this.brands.set(brands);
        this.carModels.set(carModels);
        this.loadProducts(false);
      },
      error: () => {
        this.hasError.set(true);
        this.isLoading.set(false);
      },
    });
  }

  protected loadProducts(syncUrl = true): void {
    this.isLoading.set(true);
    this.hasError.set(false);

    this.productService
      .getProducts({
        name: this.searchTerm,
        categoryId: this.selectedCategoryId,
        brandId: this.selectedBrandId,
        carModel: this.selectedCarModel,
        sort: this.sort,
        page: this.page(),
        pageSize: 12,
      })
      .subscribe({
        next: (result) => {
          this.products.set(result.items);
          this.totalCount.set(result.totalCount);
          this.totalPages.set(result.totalPages || 1);
          this.isLoading.set(false);
          if (syncUrl) {
            this.syncQueryParams();
          }
        },
        error: () => {
          this.isLoading.set(false);
          this.hasError.set(true);
        },
      });
  }

  protected onFilterChange(): void {
    this.page.set(1);
    this.loadProducts();
  }

  protected onPageChange(page: number): void {
    this.page.set(page);
    this.loadProducts();
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  protected clearFilters(): void {
    this.searchTerm = '';
    this.selectedCategoryId = null;
    this.selectedBrandId = null;
    this.selectedCarModel = '';
    this.sort = 'newest';
    this.onFilterChange();
  }

  protected toggleFiltersPanel(): void {
    this.isFiltersOpen.update((open) => !open);
  }

  private syncQueryParams(): void {
    if (typeof window === 'undefined') {
      return;
    }

    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {
        search: this.searchTerm || null,
        categoryId: this.selectedCategoryId || null,
        carModel: this.selectedCarModel || null,
        page: this.page() > 1 ? this.page() : null,
      },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }
}
