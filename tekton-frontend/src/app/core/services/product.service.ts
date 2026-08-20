import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, forkJoin, of } from 'rxjs';
import { ProductImageType } from '../enums/product-image-type.enum';
import { PagedResult, Product } from '../models/product.model';
import { ProductCreate } from '../models/product-create.model';
import { ProductImage } from '../models/product-image.model';
import { ProductImageUpload } from '../models/product-image-upload.model';
import { ProductSpecification } from '../models/product-specification.model';
import { ProductSpecificationPayload } from '../models/product-specification-payload.model';
import { environment } from '../../../environments/environment';

export interface ProductFilters {
  name?: string;
  productNumber?: string;
  categoryId?: number | null;
  brandId?: number | null;
  carModel?: string;
  sort?: 'newest' | 'oldest' | 'name';
  page?: number;
  pageSize?: number;
}

@Injectable({
  providedIn: 'root',
})
export class ProductService {
  private readonly http = inject(HttpClient);
  private readonly apiBaseUrl = environment.apiBaseUrl;
  private readonly staticImagesBaseUrl = environment.staticImagesBaseUrl;

  getProducts(filters?: ProductFilters): Observable<PagedResult<Product>> {
    const params = this.buildProductFilterParams(filters);
    return this.http.get<PagedResult<Product>>(`${this.apiBaseUrl}/products`, { params });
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

  getRelatedProducts(id: number): Observable<Product[]> {
    return this.http.get<Product[]>(`${this.apiBaseUrl}/products/${id}/related`);
  }

  getCarModels(): Observable<string[]> {
    return this.http.get<string[]>(`${this.apiBaseUrl}/products/filters/car-models`);
  }

  getProductNumbers(): Observable<string[]> {
    return this.http.get<string[]>(`${this.apiBaseUrl}/products/filters/product-numbers`);
  }

  createProduct(payload: ProductCreate): Observable<Product> {
    return this.http.post<Product>(`${this.apiBaseUrl}/products`, payload);
  }

  updateProduct(id: number, payload: ProductCreate): Observable<void> {
    return this.http.put<void>(`${this.apiBaseUrl}/products/${id}`, payload);
  }

  deleteProduct(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiBaseUrl}/products/${id}`);
  }

  uploadProductImage(productId: number, payload: ProductImageUpload): Observable<ProductImage> {
    const formData = new FormData();
    formData.append('file', payload.file);
    formData.append('imageType', String(payload.imageType));

    return this.http.post<ProductImage>(
      `${this.apiBaseUrl}/products/${productId}/upload-image`,
      formData,
    );
  }

  uploadProductImages(productId: number, payloads: ProductImageUpload[]): Observable<ProductImage[]> {
    if (!payloads.length) {
      return of([]);
    }

    return forkJoin(payloads.map((payload) => this.uploadProductImage(productId, payload)));
  }

  updateProductImageType(productId: number, imageId: number, imageType: number): Observable<void> {
    return this.http.put<void>(
      `${this.apiBaseUrl}/products/${productId}/images/${imageId}`,
      { imageType },
    );
  }

  deleteProductImage(productId: number, imageId: number): Observable<void> {
    return this.http.delete<void>(`${this.apiBaseUrl}/products/${productId}/images/${imageId}`);
  }

  addSpecification(
    productId: number,
    payload: ProductSpecificationPayload,
  ): Observable<ProductSpecification> {
    return this.http.post<ProductSpecification>(
      `${this.apiBaseUrl}/products/${productId}/specifications`,
      payload,
    );
  }

  updateSpecification(specificationId: number, payload: ProductSpecificationPayload): Observable<void> {
    return this.http.put<void>(
      `${this.apiBaseUrl}/products/specifications/${specificationId}`,
      payload,
    );
  }

  deleteSpecification(specificationId: number): Observable<void> {
    return this.http.delete<void>(`${this.apiBaseUrl}/products/specifications/${specificationId}`);
  }

  getImageUrl(imageUrl: string): string {
    if (!imageUrl) {
      return 'assets/images/hero.png';
    }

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

  displayName(product: Product, lang: 'en' | 'ar'): string {
    if (lang === 'ar' && product.nameAr?.trim()) {
      return product.nameAr;
    }
    return product.name;
  }

  displayDescription(product: Product, lang: 'en' | 'ar'): string {
    if (lang === 'ar' && product.descriptionAr?.trim()) {
      return product.descriptionAr;
    }
    return product.description;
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
    if (filters.categoryId) {
      params = params.set('categoryId', filters.categoryId);
    }
    if (filters.brandId) {
      params = params.set('brandId', filters.brandId);
    }
    if (filters.carModel?.trim()) {
      params = params.set('carModel', filters.carModel.trim());
    }
    if (filters.sort) {
      params = params.set('sort', filters.sort);
    }
    if (filters.page) {
      params = params.set('page', filters.page);
    }
    if (filters.pageSize) {
      params = params.set('pageSize', filters.pageSize);
    }

    return params;
  }
}
