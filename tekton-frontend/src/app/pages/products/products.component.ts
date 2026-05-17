import { Component, OnInit, signal } from '@angular/core';
import { forkJoin } from 'rxjs';
import { Product } from '../../core/models/product.model';
import { ProductService } from '../../core/services/product.service';
import { ProductCardComponent } from '../../shared/product-card/product-card.component';
import { SectionTitleComponent } from '../../shared/section-title/section-title.component';

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [ProductCardComponent, SectionTitleComponent],
  templateUrl: './products.component.html',
  styleUrl: './products.component.scss',
})
export class ProductsComponent implements OnInit {
  public readonly products = signal<Product[]>([]);
  public readonly filteredProducts = signal<Product[]>([]);
  public readonly categories = signal<string[]>([]);
  public readonly carModels = signal<string[]>([]);
  public readonly productNumbers = signal<string[]>([]);
  public readonly selectedCategory = signal('All');
  public readonly selectedCarModel = signal('All');
  public readonly selectedProductNumber = signal('All');
  public readonly searchTerm = signal('');
  public readonly isLoading = signal(true);
  public readonly hasError = signal(false);

  constructor(private readonly productService: ProductService) {}

  ngOnInit(): void {
    forkJoin({
      products: this.productService.getAllProducts(),
      categories: this.productService.getCategories(),
      carModels: this.productService.getCarModels(),
      productNumbers: this.productService.getProductNumbers(),
    }).subscribe({
      next: ({ products, categories, carModels, productNumbers }) => {
        this.products.set(products);
        this.categories.set(['All', ...categories]);
        this.carModels.set(['All', ...carModels]);
        this.productNumbers.set(['All', ...productNumbers]);
        this.applyFilters();
        this.isLoading.set(false);
      },
      error: () => {
        this.isLoading.set(false);
        this.hasError.set(true);
      },
    });
  }

  public filterByCategory(category: string): void {
    this.selectedCategory.set(category);
    this.applyFilters();
  }

  public onSearchInput(event: Event): void {
    const value = (event.target as HTMLInputElement | null)?.value ?? '';
    this.searchTerm.set(value);
    this.applyFilters();
  }

  public onCarModelChange(event: Event): void {
    const value = (event.target as HTMLSelectElement | null)?.value ?? 'All';
    this.selectedCarModel.set(value);
    this.applyFilters();
  }

  public onProductNumberChange(event: Event): void {
    const value = (event.target as HTMLSelectElement | null)?.value ?? 'All';
    this.selectedProductNumber.set(value);
    this.applyFilters();
  }

  public clearSearch(): void {
    this.searchTerm.set('');
    this.applyFilters();
  }

  private applyFilters(): void {
    const category = this.selectedCategory();
    const carModel = this.selectedCarModel();
    const productNumber = this.selectedProductNumber();
    const query = this.normalize(this.searchTerm());

    const results = this.products().filter((product) => {
      const matchesCategory = category === 'All' || product.category === category;
      const matchesCarModel = carModel === 'All' || product.carModel === carModel;
      const matchesProductNumber =
        productNumber === 'All' || product.productNumber === productNumber;

      if (!matchesCategory || !matchesCarModel || !matchesProductNumber) {
        return false;
      }

      if (!query) {
        return true;
      }

      return this.getSearchableText(product).includes(query);
    });

    this.filteredProducts.set(results);
  }

  private getSearchableText(product: Product): string {
    const specsText = product.specifications
      .map((specification) => `${specification.key} ${specification.value}`)
      .join(' ');

    return this.normalize(
      `${product.name} ${product.productNumber} ${product.description} ${product.category} ${product.carModel} ${specsText}`,
    );
  }

  private normalize(value: string): string {
    return value.toLowerCase().trim().replace(/\s+/g, ' ');
  }
}
