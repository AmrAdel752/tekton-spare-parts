import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { timeout } from 'rxjs';
import { ProductImageType } from '../../core/enums/product-image-type.enum';
import { Product } from '../../core/models/product.model';
import { ProductImage } from '../../core/models/product-image.model';
import { ProductService } from '../../core/services/product.service';

@Component({
  selector: 'app-product-details',
  standalone: true,
  templateUrl: './product-details.component.html',
  styleUrl: './product-details.component.scss',
})
export class ProductDetailsComponent implements OnInit {
  protected readonly reservationEmail = 'sales@tekton.tw';
  protected readonly reservationWhatsappNumber = '886974142043';
  protected product: Product | null = null;
  protected primaryImage = '';
  protected galleryImages: ProductImage[] = [];
  protected diagramImages: ProductImage[] = [];
  protected isLoading = true;
  protected hasError = false;

  constructor(
    private readonly route: ActivatedRoute,
    private readonly productService: ProductService,
  ) {}

  ngOnInit(): void {
    this.route.paramMap.subscribe((params) => {
      const id = Number(params.get('id'));
      if (!id) {
        this.hasError = true;
        this.isLoading = false;
        return;
      }

      this.tryHydrateProduct(id);
      this.loadProduct(id);
    });
  }

  protected getImageUrl(imageUrl: string): string {
    return this.productService.getImageUrl(imageUrl);
  }

  protected get reservationEmailLink(): string {
    if (!this.product) {
      return `mailto:${this.reservationEmail}`;
    }

    const subject = encodeURIComponent(`Reservation Request - ${this.product.name}`);
    const body = encodeURIComponent(this.buildReservationMessage(this.product));
    return `mailto:${this.reservationEmail}?subject=${subject}&body=${body}`;
  }

  protected get reservationWhatsappLink(): string {
    if (!this.product) {
      return `https://wa.me/${this.reservationWhatsappNumber}`;
    }

    const text = encodeURIComponent(this.buildReservationMessage(this.product));
    return `https://wa.me/${this.reservationWhatsappNumber}?text=${text}`;
  }

  private loadProduct(id: number): void {
    const hasHydratedProduct = this.product?.id === id;
    this.isLoading = !hasHydratedProduct;
    this.hasError = false;

    this.productService.getProductById(id).pipe(timeout(10000)).subscribe({
      next: (product) => {
        this.bindProduct(product);
      },
      error: () => {
        this.loadFromCacheOrFail(id);
      },
    });
  }

  private tryHydrateProduct(id: number): void {
    if (typeof window === 'undefined' || typeof history === 'undefined') {
      return;
    }

    const navigationState = history.state?.['product'] as Product | undefined;
    if (navigationState?.id === id) {
      this.bindProduct(navigationState);
    }
  }

  private loadFromCacheOrFail(id: number): void {
    this.productService.getAllProducts().subscribe({
      next: (products) => {
        const cachedProduct = products.find((product) => product.id === id) ?? null;
        if (cachedProduct) {
          this.bindProduct(cachedProduct);
          return;
        }

        this.hasError = true;
        this.isLoading = false;
      },
      error: () => {
        this.hasError = true;
        this.isLoading = false;
      },
    });
  }

  private bindProduct(product: Product): void {
    const normalizedProduct: Product = {
      ...product,
      images: Array.isArray(product.images) ? product.images : [],
      specifications: Array.isArray(product.specifications) ? product.specifications : [],
    };

    this.product = normalizedProduct;
    this.primaryImage = this.productService.getPrimaryImage(normalizedProduct);
    this.galleryImages = normalizedProduct.images.filter(
      (image) => image.imageType === ProductImageType.Gallery,
    );
    this.diagramImages = normalizedProduct.images.filter(
      (image) => image.imageType === ProductImageType.Diagram,
    );
    this.isLoading = false;
  }

  private buildReservationMessage(product: Product): string {
    return [
      'Hello TEKTON Team,',
      '',
      'I would like to reserve this product:',
      `- Product Name: ${product.name}`,
      `- Product Number: ${product.productNumber}`,
      `- Category: ${product.category}`,
      `- Car Model: ${product.carModel}`,
      '',
      'Please share availability, price, and next steps.',
      '',
      'Thank you.',
    ].join('\n');
  }
}
