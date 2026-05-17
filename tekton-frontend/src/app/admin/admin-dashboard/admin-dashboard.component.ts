import { CommonModule } from '@angular/common';
import { Component, ElementRef, OnInit, ViewChild, inject } from '@angular/core';
import { FormsModule, ReactiveFormsModule, Validators, FormBuilder } from '@angular/forms';
import { Router } from '@angular/router';
import {
  catchError,
  finalize,
  from,
  map,
  mergeMap,
  of,
  tap,
  timeout,
  toArray,
} from 'rxjs';
import { ProductImageType } from '../../core/enums/product-image-type.enum';
import { ProductCreate } from '../../core/models/product-create.model';
import { ProductImage } from '../../core/models/product-image.model';
import { Product } from '../../core/models/product.model';
import { ProductSpecification } from '../../core/models/product-specification.model';
import { AdminService } from '../../core/services/admin.service';
import { ProductService } from '../../core/services/product.service';

interface ImageUploadResult {
  fileName: string;
  image: ProductImage | null;
  isError: boolean;
}

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './admin-dashboard.component.html',
  styleUrl: './admin-dashboard.component.scss',
})
export class AdminDashboardComponent implements OnInit {
  private readonly formBuilder = inject(FormBuilder);
  private readonly imageUploadTimeoutMs = 45000;
  private readonly imageUploadConcurrency = 3;

  @ViewChild('imageFileInput') private imageFileInput?: ElementRef<HTMLInputElement>;

  protected readonly imageTypeOptions = [
    { label: 'Primary', value: ProductImageType.Primary },
    { label: 'Final', value: ProductImageType.Final },
    { label: 'Diagram', value: ProductImageType.Diagram },
    { label: 'Specification', value: ProductImageType.Specification },
    { label: 'Gallery', value: ProductImageType.Gallery },
  ];

  protected readonly productForm = this.formBuilder.nonNullable.group({
    name: ['', [Validators.required]],
    productNumber: ['', [Validators.required]],
    description: ['', [Validators.required]],
    category: ['', [Validators.required]],
    carModel: ['', [Validators.required]],
    isFeatured: [false],
    isOnOffer: [false],
  });

  protected readonly specificationForm = this.formBuilder.nonNullable.group({
    key: ['', [Validators.required]],
    value: ['', [Validators.required]],
  });

  protected products: Product[] = [];
  protected selectedProduct: Product | null = null;
  protected selectedProductId: number | null = null;
  protected editingSpecificationId: number | null = null;
  protected selectedImageType: ProductImageType = ProductImageType.Gallery;
  protected selectedImageFiles: File[] = [];
  protected isLoading = false;
  protected isSavingProduct = false;
  protected isUploadingImage = false;
  protected isSavingSpecification = false;
  protected updatingImageIds = new Set<number>();
  protected deletingImageIds = new Set<number>();
  protected imageUploadProgressMessage = '';
  protected statusMessage = '';
  protected errorMessage = '';
  protected isSyncingProducts = false;
  protected productSearchTerm = '';

  constructor(
    private readonly productService: ProductService,
    private readonly adminService: AdminService,
    private readonly router: Router,
  ) {}

  public ngOnInit(): void {
    this.loadProducts();
  }

  protected get isEditingProduct(): boolean {
    return this.selectedProductId !== null;
  }

  protected get hasSelectedProduct(): boolean {
    return this.selectedProduct !== null;
  }

  protected get visibleProducts(): Product[] {
    const query = this.productSearchTerm.trim().toLowerCase();
    if (!query) {
      return this.products;
    }

    return this.products.filter((product) =>
      `${product.name} ${product.productNumber} ${product.category} ${product.carModel}`
        .toLowerCase()
        .includes(query),
    );
  }

  protected startCreateMode(): void {
    this.selectedProduct = null;
    this.selectedProductId = null;
    this.editingSpecificationId = null;
    this.resetSelectedImageFiles();
    this.selectedImageType = ProductImageType.Gallery;
    this.productForm.reset({
      name: '',
      productNumber: '',
      description: '',
      category: '',
      carModel: '',
      isFeatured: false,
      isOnOffer: false,
    });
    this.specificationForm.reset({ key: '', value: '' });
    this.clearMessages();
  }

  protected editProduct(product: Product): void {
    this.selectedProduct = product;
    this.selectedProductId = product.id;
    this.editingSpecificationId = null;
    this.resetSelectedImageFiles();
    this.productForm.setValue({
      name: product.name,
      productNumber: product.productNumber,
      description: product.description,
      category: product.category,
      carModel: product.carModel,
      isFeatured: product.isFeatured,
      isOnOffer: product.isOnOffer,
    });
    this.specificationForm.reset({ key: '', value: '' });
  }

  protected saveProduct(): void {
    if (this.productForm.invalid || this.isSavingProduct) {
      this.productForm.markAllAsTouched();
      return;
    }

    this.clearMessages();
    this.isSavingProduct = true;

    const payload: ProductCreate = this.productForm.getRawValue();

    if (!this.selectedProductId) {
      const optimisticId = -Date.now();
      const optimisticProduct: Product = {
        id: optimisticId,
        name: payload.name,
        productNumber: payload.productNumber,
        description: payload.description,
        category: payload.category,
        carModel: payload.carModel,
        isFeatured: payload.isFeatured,
        isOnOffer: payload.isOnOffer,
        createdAt: new Date().toISOString(),
        images: [],
        specifications: [],
      };

      this.products = [optimisticProduct, ...this.products];
      this.editProduct(optimisticProduct);
      this.statusMessage = 'Saving product...';

      this.productService.createProduct(payload).subscribe({
        next: (createdProduct) => {
          this.statusMessage = 'Product created successfully.';
          this.isSavingProduct = false;
          this.products = this.products.map((product) =>
            product.id === optimisticId ? createdProduct : product,
          );
          this.editProduct(createdProduct);
        },
        error: () => {
          this.products = this.products.filter((product) => product.id !== optimisticId);
          if (this.selectedProductId === optimisticId) {
            this.selectedProduct = null;
            this.selectedProductId = null;
          }
          this.errorMessage = 'Failed to create product. Check admin key and try again.';
          this.isSavingProduct = false;
        },
      });
      return;
    }

    const productId = this.selectedProductId;
    const previousProduct = this.products.find((product) => product.id === productId) ?? null;
    this.updateProductInState(productId, (product) => ({ ...product, ...payload }));
    this.syncSelectedProduct(productId);
    this.statusMessage = 'Saving changes...';

    this.productService.updateProduct(productId, payload).subscribe({
      next: () => {
        this.statusMessage = 'Product updated successfully.';
        this.isSavingProduct = false;
      },
      error: () => {
        if (previousProduct) {
          this.updateProductInState(productId, () => previousProduct);
          this.syncSelectedProduct(productId);
        }
        this.errorMessage = 'Failed to update product. Check admin key and try again.';
        this.isSavingProduct = false;
      },
    });
  }

  protected deleteProduct(product: Product | null): void {
    if (!product) {
      return;
    }

    const shouldDelete = window.confirm(`Delete "${product.name}"? This action cannot be undone.`);
    if (!shouldDelete) {
      return;
    }

    this.clearMessages();
    this.productService.deleteProduct(product.id).subscribe({
      next: () => {
        this.statusMessage = 'Product deleted successfully.';
        const wasSelected = this.selectedProductId === product.id;
        this.products = this.products.filter((item) => item.id !== product.id);
        if (wasSelected) {
          this.startCreateMode();
        }
      },
      error: () => {
        this.errorMessage = 'Failed to delete product. Check admin key and try again.';
      },
    });
  }

  protected onImageFileChange(event: Event): void {
    this.imageUploadProgressMessage = '';
    this.selectedImageFiles = Array.from((event.target as HTMLInputElement | null)?.files ?? []);
  }

  protected uploadImages(): void {
    if (!this.selectedProductId || !this.selectedImageFiles.length || this.isUploadingImage) {
      return;
    }

    this.clearMessages();
    this.isUploadingImage = true;
    const productId = this.selectedProductId;
    const imageType = this.selectedImageType;
    const filesToUpload = [...this.selectedImageFiles];
    const totalFiles = filesToUpload.length;
    const uploadedImages: ProductImage[] = [];
    const failedFileNames: string[] = [];
    let processedFiles = 0;

    this.imageUploadProgressMessage = `Uploaded 0/${totalFiles}`;
    this.statusMessage = `Uploading 0/${totalFiles} image(s)...`;

    from(filesToUpload)
      .pipe(
        mergeMap((file) =>
          this.productService.uploadProductImage(productId, { file, imageType }).pipe(
            timeout(this.imageUploadTimeoutMs),
            map((image): ImageUploadResult => ({
              fileName: file.name,
              image,
              isError: false,
            })),
            catchError(() =>
              of({
                fileName: file.name,
                image: null,
                isError: true,
              } satisfies ImageUploadResult),
            ),
          ),
          this.imageUploadConcurrency,
        ),
        tap((result) => {
          processedFiles += 1;
          this.imageUploadProgressMessage = `Uploaded ${processedFiles}/${totalFiles}`;
          this.statusMessage = `Uploading ${processedFiles}/${totalFiles} image(s)...`;

          if (result.isError) {
            failedFileNames.push(result.fileName);
            return;
          }

          if (result.image) {
            uploadedImages.push(result.image);
          }
        }),
        toArray(),
        finalize(() => {
          this.isUploadingImage = false;
          this.imageUploadProgressMessage = '';
          this.resetSelectedImageFiles();
        }),
      )
      .subscribe({
        next: () => {
          if (uploadedImages.length) {
            this.updateProductInState(productId, (product) => ({
              ...product,
              images: [...product.images, ...uploadedImages],
            }));
            this.syncSelectedProduct(productId);
          }

          const successCount = uploadedImages.length;
          const failedCount = failedFileNames.length;

          if (!failedCount) {
            this.statusMessage =
              successCount > 1 ? 'Images uploaded successfully.' : 'Image uploaded successfully.';
            this.errorMessage = '';
          } else if (successCount) {
            this.statusMessage = `${successCount} image(s) uploaded successfully.`;
            this.errorMessage = `${failedCount} file(s) failed to upload. Please retry failed files.`;
          } else {
            this.statusMessage = '';
            this.errorMessage = 'Failed to upload image(s). Check admin key, file format, and connection.';
          }

          this.syncProductFromServer(productId);
        },
        error: () => {
          this.statusMessage = '';
          this.errorMessage = 'Failed to upload image(s). Please try again.';
          this.syncProductFromServer(productId);
        },
      });
  }

  protected updateImageType(image: ProductImage, imageType: number): void {
    if (!this.selectedProductId || this.updatingImageIds.has(image.id) || image.imageType === imageType) {
      return;
    }

    this.clearMessages();
    this.updatingImageIds.add(image.id);
    const productId = this.selectedProductId;
    const nextImageType = Number(imageType);

    this.productService.updateProductImageType(productId, image.id, nextImageType).subscribe({
      next: () => {
        this.updatingImageIds.delete(image.id);
        this.statusMessage = 'Image updated successfully.';
        this.updateProductInState(productId, (product) => ({
          ...product,
          images: product.images.map((item) =>
            item.id === image.id ? { ...item, imageType: nextImageType } : item,
          ),
        }));
        this.syncSelectedProduct(productId);
      },
      error: () => {
        this.updatingImageIds.delete(image.id);
        this.errorMessage = 'Failed to update image.';
      },
    });
  }

  protected deleteImage(image: ProductImage): void {
    if (!this.selectedProductId || this.deletingImageIds.has(image.id)) {
      return;
    }

    this.clearMessages();
    this.deletingImageIds.add(image.id);
    const productId = this.selectedProductId;

    this.productService.deleteProductImage(productId, image.id).subscribe({
      next: () => {
        this.deletingImageIds.delete(image.id);
        this.statusMessage = 'Image deleted successfully.';
        this.updateProductInState(productId, (product) => ({
          ...product,
          images: product.images.filter((item) => item.id !== image.id),
        }));
        this.syncSelectedProduct(productId);
      },
      error: () => {
        this.deletingImageIds.delete(image.id);
        this.errorMessage = 'Failed to delete image.';
      },
    });
  }

  protected editSpecification(specification: ProductSpecification): void {
    this.editingSpecificationId = specification.id;
    this.specificationForm.setValue({
      key: specification.key,
      value: specification.value,
    });
    this.clearMessages();
  }

  protected cancelSpecificationEdit(): void {
    this.editingSpecificationId = null;
    this.specificationForm.reset({ key: '', value: '' });
  }

  protected saveSpecification(): void {
    if (!this.selectedProductId || this.specificationForm.invalid || this.isSavingSpecification) {
      this.specificationForm.markAllAsTouched();
      return;
    }

    this.clearMessages();
    this.isSavingSpecification = true;
    const payload = this.specificationForm.getRawValue();

    if (this.editingSpecificationId) {
      const specificationId = this.editingSpecificationId;
      this.productService.updateSpecification(this.editingSpecificationId, payload).subscribe({
        next: () => {
          this.statusMessage = 'Specification updated successfully.';
          this.isSavingSpecification = false;
          this.editingSpecificationId = null;
          this.specificationForm.reset({ key: '', value: '' });
          this.updateSpecificationsInState((specification) =>
            specification.id === specificationId ? { ...specification, ...payload } : specification,
          );
        },
        error: () => {
          this.errorMessage = 'Failed to update specification. Check admin key and try again.';
          this.isSavingSpecification = false;
        },
      });
      return;
    }

    const productId = this.selectedProductId;
    this.productService.addSpecification(this.selectedProductId, payload).subscribe({
      next: (specification) => {
        this.statusMessage = 'Specification added successfully.';
        this.isSavingSpecification = false;
        this.specificationForm.reset({ key: '', value: '' });
        this.updateProductInState(productId, (product) => ({
          ...product,
          specifications: [...product.specifications, specification],
        }));
        this.syncSelectedProduct(productId);
      },
      error: () => {
        this.errorMessage = 'Failed to add specification. Check admin key and try again.';
        this.isSavingSpecification = false;
      },
    });
  }

  protected deleteSpecification(specification: ProductSpecification): void {
    const shouldDelete = window.confirm(`Delete specification "${specification.key}"?`);
    if (!shouldDelete) {
      return;
    }

    this.clearMessages();
    const productId = this.selectedProductId;
    this.productService.deleteSpecification(specification.id).subscribe({
      next: () => {
        this.statusMessage = 'Specification deleted successfully.';
        this.updateSpecificationsInState((item) => item.id === specification.id ? null : item);
        if (productId) {
          this.syncSelectedProduct(productId);
        }
      },
      error: () => {
        this.errorMessage = 'Failed to delete specification. Check admin key and try again.';
      },
    });
  }

  protected getImageUrl(imageUrl: string): string {
    return this.productService.getImageUrl(imageUrl);
  }

  protected logout(): void {
    this.adminService.logout();
    void this.router.navigateByUrl('/admin-login');
  }

  protected onProductSearchInput(event: Event): void {
    this.productSearchTerm = (event.target as HTMLInputElement | null)?.value ?? '';
  }

  protected clearProductSearch(): void {
    this.productSearchTerm = '';
  }

  private loadProducts(selectedProductId?: number): void {
    const cachedProducts = this.productService.getCachedProductsSnapshot();
    if (cachedProducts.length) {
      this.products = cachedProducts;
      this.isLoading = false;
      this.isSyncingProducts = true;

      const cachedTargetId = selectedProductId ?? this.selectedProductId;
      if (cachedTargetId) {
        const cachedMatchedProduct =
          this.products.find((product) => product.id === cachedTargetId) ?? null;
        if (cachedMatchedProduct) {
          this.editProduct(cachedMatchedProduct);
        }
      }
    } else {
      this.isLoading = true;
      this.isSyncingProducts = false;
    }

    this.productService.refreshAllProductsFromServer().pipe(timeout(12000)).subscribe({
      next: (products) => {
        this.products = products;
        this.isLoading = false;
        this.isSyncingProducts = false;

        const targetId = selectedProductId ?? this.selectedProductId;
        if (!targetId) {
          return;
        }

        const matchedProduct = this.products.find((product) => product.id === targetId) ?? null;
        if (!matchedProduct) {
          this.startCreateMode();
          return;
        }

        this.editProduct(matchedProduct);
      },
      error: () => {
        this.isLoading = false;
        this.isSyncingProducts = false;
        this.errorMessage = 'Failed to load products.';
      },
    });
  }

  private clearMessages(): void {
    this.statusMessage = '';
    this.errorMessage = '';
  }

  private resetSelectedImageFiles(): void {
    this.selectedImageFiles = [];
    if (this.imageFileInput?.nativeElement) {
      this.imageFileInput.nativeElement.value = '';
    }
  }

  private updateProductInState(productId: number, updater: (product: Product) => Product): void {
    this.products = this.products.map((product) => (product.id === productId ? updater(product) : product));
  }

  private syncSelectedProduct(productId: number): void {
    const updatedProduct = this.products.find((product) => product.id === productId) ?? null;
    if (!updatedProduct) {
      return;
    }

    this.selectedProduct = updatedProduct;
  }

  private syncProductFromServer(productId: number): void {
    this.productService.getProductById(productId).pipe(timeout(12000)).subscribe({
      next: (product) => {
        let productFound = false;
        this.products = this.products.map((item) => {
          if (item.id !== product.id) {
            return item;
          }

          productFound = true;
          return product;
        });

        if (!productFound) {
          this.products = [product, ...this.products];
        }

        this.selectedProduct = product;
        this.selectedProductId = product.id;
      },
      error: () => {
        if (!this.errorMessage) {
          this.errorMessage = 'Images may be uploaded, but refresh was not completed. Please reload if needed.';
        }
      },
    });
  }

  private updateSpecificationsInState(
    updater: (specification: ProductSpecification) => ProductSpecification | null,
  ): void {
    if (!this.selectedProductId) {
      return;
    }

    this.updateProductInState(this.selectedProductId, (product) => ({
      ...product,
      specifications: product.specifications
        .map((specification) => updater(specification))
        .filter((specification): specification is ProductSpecification => specification !== null),
    }));

    this.syncSelectedProduct(this.selectedProductId);
  }
}
