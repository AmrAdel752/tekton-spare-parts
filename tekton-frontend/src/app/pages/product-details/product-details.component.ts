import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { timeout } from 'rxjs';
import { ProductImageType } from '../../core/enums/product-image-type.enum';
import { Product } from '../../core/models/product.model';
import { ProductImage } from '../../core/models/product-image.model';
import { ProductService } from '../../core/services/product.service';
import { QuoteCartService } from '../../core/services/quote-cart.service';
import { WishlistService } from '../../core/services/wishlist.service';
import { CompareService } from '../../core/services/compare.service';
import { ToastService } from '../../core/services/toast.service';
import { TranslationService } from '../../core/services/translation.service';
import { TranslatePipe } from '../../core/pipes/translate.pipe';
import { ProductCardComponent } from '../../shared/product-card/product-card.component';
import { SkeletonComponent } from '../../shared/ui/skeleton/skeleton.component';
import { EmptyStateComponent } from '../../shared/ui/empty-state/empty-state.component';

type DetailsTab = 'description' | 'specifications';

@Component({
  selector: 'app-product-details',
  standalone: true,
  imports: [RouterLink, TranslatePipe, ProductCardComponent, SkeletonComponent, EmptyStateComponent],
  templateUrl: './product-details.component.html',
  styleUrl: './product-details.component.scss',
})
export class ProductDetailsComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly productService = inject(ProductService);
  private readonly toastService = inject(ToastService);

  protected readonly quoteCart = inject(QuoteCartService);
  protected readonly wishlist = inject(WishlistService);
  protected readonly compare = inject(CompareService);
  protected readonly translation = inject(TranslationService);

  // Placeholder contact number — replace with the real business WhatsApp line before launch.
  protected readonly whatsappNumber = '15550100100';

  protected product = signal<Product | null>(null);
  protected activeImage = signal('');
  protected galleryImages = signal<ProductImage[]>([]);
  protected allImages = signal<ProductImage[]>([]);
  protected relatedProducts = signal<Product[]>([]);
  protected isLoading = signal(true);
  protected hasError = signal(false);
  protected activeTab = signal<DetailsTab>('description');
  protected quantity = signal(1);

  ngOnInit(): void {
    this.route.paramMap.subscribe((params) => {
      const id = Number(params.get('id'));
      if (!id) {
        this.hasError.set(true);
        this.isLoading.set(false);
        return;
      }

      this.loadProduct(id);
    });
  }

  protected get displayName(): string {
    const product = this.product();
    return product ? this.productService.displayName(product, this.translation.lang()) : '';
  }

  protected get displayDescription(): string {
    const product = this.product();
    return product ? this.productService.displayDescription(product, this.translation.lang()) : '';
  }

  protected getImageUrl(imageUrl: string): string {
    return this.productService.getImageUrl(imageUrl);
  }

  protected selectImage(url: string): void {
    this.activeImage.set(url);
  }

  protected setTab(tab: DetailsTab): void {
    this.activeTab.set(tab);
  }

  protected changeQuantity(delta: number): void {
    this.quantity.update((value) => Math.max(1, value + delta));
  }

  protected addToQuote(): void {
    const product = this.product();
    if (!product) {
      return;
    }
    this.quoteCart.add(product, this.quantity());
    this.toastService.success(this.translation.t('common.addedToQuote'));
  }

  protected toggleWishlist(): void {
    const product = this.product();
    if (product) {
      this.wishlist.toggle(product);
    }
  }

  protected toggleCompare(): void {
    const product = this.product();
    if (!product) {
      return;
    }
    const added = this.compare.toggle(product);
    if (!added) {
      this.toastService.info(this.translation.t('compare.addMore'));
    }
  }

  protected get whatsappLink(): string {
    const product = this.product();
    if (!product) {
      return `https://wa.me/${this.whatsappNumber}`;
    }

    const text = encodeURIComponent(
      `Hello TEKTON, I'm interested in "${product.name}" (Part #${product.productNumber}). Could you share price and availability?`,
    );
    return `https://wa.me/${this.whatsappNumber}?text=${text}`;
  }

  protected shareProduct(): void {
    const product = this.product();
    if (typeof navigator === 'undefined' || !product) {
      return;
    }

    const shareData = {
      title: product.name,
      text: `${product.name} — TEKTON genuine spare parts`,
      url: typeof window !== 'undefined' ? window.location.href : '',
    };

    if (navigator.share) {
      navigator.share(shareData).catch(() => {});
      return;
    }

    if (navigator.clipboard && shareData.url) {
      navigator.clipboard.writeText(shareData.url).then(() => this.toastService.info('Link copied.'));
    }
  }

  private loadProduct(id: number): void {
    this.isLoading.set(true);
    this.hasError.set(false);

    this.productService.getProductById(id).pipe(timeout(10000)).subscribe({
      next: (product) => this.bindProduct(product),
      error: () => {
        this.hasError.set(true);
        this.isLoading.set(false);
      },
    });
  }

  private bindProduct(product: Product): void {
    const normalizedProduct: Product = {
      ...product,
      images: Array.isArray(product.images) ? product.images : [],
      specifications: Array.isArray(product.specifications) ? product.specifications : [],
    };

    this.product.set(normalizedProduct);
    this.quantity.set(1);
    this.activeImage.set(this.productService.getPrimaryImage(normalizedProduct));
    this.allImages.set(normalizedProduct.images);
    this.galleryImages.set(
      normalizedProduct.images.filter((image) => image.imageType !== ProductImageType.Specification),
    );
    this.isLoading.set(false);

    this.productService.getRelatedProducts(normalizedProduct.id).subscribe({
      next: (related) => this.relatedProducts.set(related),
      error: () => this.relatedProducts.set([]),
    });
  }
}
