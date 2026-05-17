import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, forkJoin, of } from 'rxjs';
import { tap } from 'rxjs/operators';
import { ProductImageType } from '../enums/product-image-type.enum';
import { Product } from '../models/product.model';
import { ProductCreate } from '../models/product-create.model';
import { ProductImage } from '../models/product-image.model';
import { ProductImageUpload } from '../models/product-image-upload.model';
import { ProductSpecification } from '../models/product-specification.model';
import { ProductSpecificationPayload } from '../models/product-specification-payload.model';
import { environment } from '../../../environments/environment';
import { AdminService } from './admin.service';

export interface ProductFilters {
  name?: string;
  productNumber?: string;
  category?: string;
  carModel?: string;
}

@Injectable({
  providedIn: 'root',
})
export class ProductService {
  private readonly http = inject(HttpClient);
  private readonly adminService = inject(AdminService);
  private readonly apiBaseUrl = environment.apiBaseUrl;
  private readonly staticImagesBaseUrl = environment.staticImagesBaseUrl;
  private readonly productsCacheStorageKey = 'tekton-products-cache-v1';
  private productsCache: Product[] | null = null;

  constructor() {
    this.restoreProductsCache();
  }

  getCachedProductsSnapshot(): Product[] {
    if (!this.productsCache) {
      return [];
    }

    return [...this.productsCache];
  }

  getAllProducts(filters?: ProductFilters): Observable<Product[]> {
    const hasFilters = this.hasAnyFilter(filters);
    if (!hasFilters && this.productsCache) {
      return of(this.productsCache);
    }

    const params = this.buildProductFilterParams(filters);
    return this.http.get<Product[]>(`${this.apiBaseUrl}/products`, { params }).pipe(
      tap((products) => {
        if (!hasFilters) {
          this.setProductsCache(products);
        }
      }),
    );
  }

  refreshAllProductsFromServer(): Observable<Product[]> {
    return this.http.get<Product[]>(`${this.apiBaseUrl}/products`).pipe(
      tap((products) => {
        this.setProductsCache(products);
      }),
    );
  }

  getFeaturedProducts(): Observable<Product[]> {
    return this.http.get<Product[]>(`${this.apiBaseUrl}/products/featured`);
  }

  getOffers(): Observable<Product[]> {
    return this.http.get<Product[]>(`${this.apiBaseUrl}/products/offers`);
  }

  getProductById(id: number): Observable<Product> {
    return this.http.get<Product>(`${this.apiBaseUrl}/products/${id}`);
  }

  getCarModels(): Observable<string[]> {
    return this.http.get<string[]>(`${this.apiBaseUrl}/products/filters/car-models`);
  }

  getCategories(): Observable<string[]> {
    return this.http.get<string[]>(`${this.apiBaseUrl}/products/filters/categories`);
  }

  getProductNumbers(): Observable<string[]> {
    return this.http.get<string[]>(`${this.apiBaseUrl}/products/filters/product-numbers`);
  }

  createProduct(payload: ProductCreate): Observable<Product> {
    return this.http
      .post<Product>(`${this.apiBaseUrl}/products`, payload, this.withAdminHeaders())
      .pipe(
        tap((createdProduct) => {
          if (this.productsCache) {
            this.setProductsCache([createdProduct, ...this.productsCache]);
          }
        }),
      );
  }

  updateProduct(id: number, payload: ProductCreate): Observable<void> {
    return this.http.put<void>(`${this.apiBaseUrl}/products/${id}`, payload, this.withAdminHeaders()).pipe(
      tap(() => {
        if (!this.productsCache) {
          return;
        }

        this.setProductsCache(
          this.productsCache.map((product) => (product.id === id ? { ...product, ...payload } : product)),
        );
      }),
    );
  }

  deleteProduct(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiBaseUrl}/products/${id}`, this.withAdminHeaders()).pipe(
      tap(() => {
        if (!this.productsCache) {
          return;
        }

        this.setProductsCache(this.productsCache.filter((product) => product.id !== id));
      }),
    );
  }

  uploadProductImage(productId: number, payload: ProductImageUpload): Observable<ProductImage> {
    const formData = new FormData();
    formData.append('file', payload.file);
    formData.append('imageType', String(payload.imageType));

    return this.http
      .post<ProductImage>(
        `${this.apiBaseUrl}/products/${productId}/upload-image`,
        formData,
        this.withAdminHeaders(),
      )
      .pipe(
        tap((image) => {
          this.patchProductInCache(productId, (product) => ({
            ...product,
            images: [...product.images, image],
          }));
        }),
      );
  }

  uploadProductImages(productId: number, payloads: ProductImageUpload[]): Observable<ProductImage[]> {
    if (!payloads.length) {
      return of([]);
    }

    return forkJoin(payloads.map((payload) => this.uploadProductImage(productId, payload)));
  }

  updateProductImageType(productId: number, imageId: number, imageType: number): Observable<void> {
    return this.http
      .put<void>(
        `${this.apiBaseUrl}/products/${productId}/images/${imageId}`,
        { imageType },
        this.withAdminHeaders(),
      )
      .pipe(
        tap(() => {
          this.patchProductInCache(productId, (product) => ({
            ...product,
            images: product.images.map((image) =>
              image.id === imageId ? { ...image, imageType } : image,
            ),
          }));
        }),
      );
  }

  deleteProductImage(productId: number, imageId: number): Observable<void> {
    return this.http
      .delete<void>(`${this.apiBaseUrl}/products/${productId}/images/${imageId}`, this.withAdminHeaders())
      .pipe(
        tap(() => {
          this.patchProductInCache(productId, (product) => ({
            ...product,
            images: product.images.filter((image) => image.id !== imageId),
          }));
        }),
      );
  }

  addSpecification(
    productId: number,
    payload: ProductSpecificationPayload,
  ): Observable<ProductSpecification> {
    return this.http
      .post<ProductSpecification>(
        `${this.apiBaseUrl}/products/${productId}/specifications`,
        payload,
        this.withAdminHeaders(),
      )
      .pipe(
        tap((specification) => {
          this.patchProductInCache(productId, (product) => ({
            ...product,
            specifications: [...product.specifications, specification],
          }));
        }),
      );
  }

  updateSpecification(specificationId: number, payload: ProductSpecificationPayload): Observable<void> {
    return this.http.put<void>(
      `${this.apiBaseUrl}/products/specifications/${specificationId}`,
      payload,
      this.withAdminHeaders(),
    ).pipe(
      tap(() => {
        if (!this.productsCache) {
          return;
        }

        this.setProductsCache(
          this.productsCache.map((product) => ({
            ...product,
            specifications: product.specifications.map((specification) =>
              specification.id === specificationId ? { ...specification, ...payload } : specification,
            ),
          })),
        );
      }),
    );
  }

  deleteSpecification(specificationId: number): Observable<void> {
    return this.http.delete<void>(
      `${this.apiBaseUrl}/products/specifications/${specificationId}`,
      this.withAdminHeaders(),
    ).pipe(
      tap(() => {
        if (!this.productsCache) {
          return;
        }

        this.setProductsCache(
          this.productsCache.map((product) => ({
            ...product,
            specifications: product.specifications.filter(
              (specification) => specification.id !== specificationId,
            ),
          })),
        );
      }),
    );
  }

  getImageUrl(imageUrl: string): string {
    return `${this.staticImagesBaseUrl}${imageUrl}`;
  }

  getPrimaryImage(product: Product): string {
    const preferredImage =
      product.images?.find((image) => image.imageType === ProductImageType.Final) ??
      product.images?.find((image) => image.imageType === ProductImageType.Primary) ??
      product.images?.find((image) => image.imageType === ProductImageType.Gallery) ??
      product.images?.[0];

    if (!preferredImage?.imageUrl) {
      return 'assets/images/hero.png';
    }

    return this.getImageUrl(preferredImage.imageUrl);
  }

  private withAdminHeaders(): { headers: ReturnType<AdminService['getAdminHeaders']> } {
    return {
      headers: this.adminService.getAdminHeaders(),
    };
  }

  private hasAnyFilter(filters?: ProductFilters): boolean {
    if (!filters) {
      return false;
    }

    return Boolean(
      filters.name?.trim() ||
        filters.productNumber?.trim() ||
        filters.category?.trim() ||
        filters.carModel?.trim(),
    );
  }

  private patchProductInCache(productId: number, updater: (product: Product) => Product): void {
    if (!this.productsCache) {
      return;
    }

    this.setProductsCache(
      this.productsCache.map((product) => (product.id === productId ? updater(product) : product)),
    );
  }

  private setProductsCache(products: Product[]): void {
    this.productsCache = products;
    this.persistProductsCache();
  }

  private persistProductsCache(): void {
    if (typeof window === 'undefined' || !this.productsCache) {
      return;
    }

    window.localStorage.setItem(this.productsCacheStorageKey, JSON.stringify(this.productsCache));
  }

  private restoreProductsCache(): void {
    if (typeof window === 'undefined') {
      return;
    }

    const rawCache = window.localStorage.getItem(this.productsCacheStorageKey);
    if (!rawCache) {
      return;
    }

    try {
      const parsed = JSON.parse(rawCache) as Product[];
      if (Array.isArray(parsed)) {
        this.productsCache = parsed;
      }
    } catch {
      window.localStorage.removeItem(this.productsCacheStorageKey);
    }
  }

  private buildProductFilterParams(filters?: ProductFilters): HttpParams {
    let params = new HttpParams();
    if (!filters) {
      return params;
    }

    if (filters.name?.trim()) {
      params = params.set('name', filters.name.trim());
    }
    if (filters.productNumber?.trim()) {
      params = params.set('productNumber', filters.productNumber.trim());
    }
    if (filters.category?.trim()) {
      params = params.set('category', filters.category.trim());
    }
    if (filters.carModel?.trim()) {
      params = params.set('carModel', filters.carModel.trim());
    }

    return params;
  }
}
