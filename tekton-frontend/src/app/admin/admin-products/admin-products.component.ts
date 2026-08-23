import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, ElementRef, OnInit, ViewChild, inject } from '@angular/core';
import { FormsModule, ReactiveFormsModule, Validators, FormBuilder } from '@angular/forms';
import {
  catchError,
  finalize,
  forkJoin,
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
import { Category } from '../../core/models/category.model';
import { Brand } from '../../core/models/brand.model';
import { ProductSpecification } from '../../core/models/product-specification.model';
import { CategoryService } from '../../core/services/category.service';
import { BrandService } from '../../core/services/brand.service';
import { ProductService } from '../../core/services/product.service';
import { TranslationService } from '../../core/services/translation.service';
import { TranslatePipe } from '../../core/pipes/translate.pipe';

interface ImageUploadResult {
  fileName: string;
  image: ProductImage | null;
  isError: boolean;
}

@Component({
  selector: 'app-admin-products',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, TranslatePipe],
  templateUrl: './admin-products.component.html',
  styleUrl: './admin-products.component.scss',
})
export class AdminProductsComponent implements OnInit {
  private readonly formBuilder = inject(FormBuilder);
  private readonly productService = inject(ProductService);
  private readonly categoryService = inject(CategoryService);
  private readonly brandService = inject(BrandService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly translation = inject(TranslationService);
  private readonly imageUploadTimeoutMs = 45000;
  private readonly imageUploadConcurrency = 3;

  @ViewChild('imageFileInput') private imageFileInput?: ElementRef<HTMLInputElement>;

  protected readonly imageTypeOptions = [
    { labelKey: 'admin.products.imageTypePrimary', value: ProductImageType.Primary },
    { labelKey: 'admin.products.imageTypeFinal', value: ProductImageType.Final },
    { labelKey: 'admin.products.imageTypeDiagram', value: ProductImageType.Diagram },
    { labelKey: 'admin.products.imageTypeSpecification', value: ProductImageType.Specification },
    { labelKey: 'admin.products.imageTypeGallery', value: ProductImageType.Gallery },
  ];

  protected readonly productForm = this.formBuilder.nonNullable.group({
    name: ['', [Validators.required]],
    nameAr: [''],
    productNumber: ['', [Validators.required]],
    description: ['', [Validators.required]],
    descriptionAr: [''],
    categoryId: this.formBuilder.control<number | null>(null),
    brandId: this.formBuilder.control<number | null>(null),
    carModel: ['', [Validators.required]],
    isFeatured: [false],
    isOnOffer: [false],
  });

  protected readonly specificationForm = this.formBuilder.nonNullable.group({
    key: ['', [Validators.required]],
    value: ['', [Validators.required]],
  });

  protected products: Product[] = [];
  protected categories: Category[] = [];
  protected brands: Brand[] = [];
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
  protected productSearchTerm = '';

  public ngOnInit(): void {
    this.loadReferenceData();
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
      `${product.name} ${product.productNumber} ${product.category?.name ?? ''} ${product.carModel}`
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
      nameAr: '',
      productNumber: '',
      description: '',
      descriptionAr: '',
      categoryId: null,
      brandId: null,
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
      nameAr: product.nameAr ?? '',
      productNumber: product.productNumber,
      description: product.description,
      descriptionAr: product.descriptionAr ?? '',
      categoryId: product.categoryId,
      brandId: product.brandId,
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
      this.statusMessage = this.translation.t('admin.products.statusSavingProduct');

      this.productService.createProduct(payload).subscribe({
        next: (createdProduct) => {
          this.statusMessage = this.translation.t('admin.products.statusProductCreated');
          this.isSavingProduct = false;
          this.products = [createdProduct, ...this.products];
          this.editProduct(createdProduct);
          this.cdr.markForCheck();
        },
        error: () => {
          this.errorMessage = this.translation.t('admin.products.errorCreateProduct');
          this.isSavingProduct = false;
          this.cdr.markForCheck();
        },
      });
      return;
    }

    const productId = this.selectedProductId;
    this.statusMessage = this.translation.t('admin.products.statusSavingChanges');

    this.productService.updateProduct(productId, payload).subscribe({
      next: () => {
        this.statusMessage = this.translation.t('admin.products.statusProductUpdated');
        this.isSavingProduct = false;
        this.syncProductFromServer(productId);
        this.cdr.markForCheck();
      },
      error: () => {
        this.errorMessage = this.translation.t('admin.products.errorUpdateProduct');
        this.isSavingProduct = false;
        this.cdr.markForCheck();
      },
    });
  }

  protected deleteProduct(product: Product | null): void {
    if (!product) {
      return;
    }

    const shouldDelete = window.confirm(
      this.translation.t('admin.products.confirmDelete', { name: product.name }),
    );
    if (!shouldDelete) {
      return;
    }

    this.clearMessages();
    this.productService.deleteProduct(product.id).subscribe({
      next: () => {
        this.statusMessage = this.translation.t('admin.products.statusProductDeleted');
        const wasSelected = this.selectedProductId === product.id;
        this.products = this.products.filter((item) => item.id !== product.id);
        if (wasSelected) {
          this.startCreateMode();
        }
        this.cdr.markForCheck();
      },
      error: () => {
        this.errorMessage = this.translation.t('admin.products.errorDeleteProduct');
        this.cdr.markForCheck();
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

    this.imageUploadProgressMessage = this.translation.t('admin.products.statusUploadedCount', {
      done: 0,
      total: totalFiles,
    });
    this.statusMessage = this.translation.t('admin.products.statusUploadingCount', { done: 0, total: totalFiles });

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
          this.imageUploadProgressMessage = this.translation.t('admin.products.statusUploadedCount', {
            done: processedFiles,
            total: totalFiles,
          });
          this.statusMessage = this.translation.t('admin.products.statusUploadingCount', {
            done: processedFiles,
            total: totalFiles,
          });

          if (result.isError) {
            failedFileNames.push(result.fileName);
            return;
          }

          if (result.image) {
            uploadedImages.push(result.image);
          }

          this.cdr.markForCheck();
        }),
        toArray(),
        finalize(() => {
          this.isUploadingImage = false;
          this.imageUploadProgressMessage = '';
          this.resetSelectedImageFiles();
          this.cdr.markForCheck();
        }),
      )
      .subscribe({
        next: () => {
          const successCount = uploadedImages.length;
          const failedCount = failedFileNames.length;

          if (!failedCount) {
            this.statusMessage = this.translation.t(
              successCount > 1 ? 'admin.products.statusImagesUploaded' : 'admin.products.statusImageUploaded',
            );
            this.errorMessage = '';
          } else if (successCount) {
            this.statusMessage = this.translation.t('admin.products.statusImagesUploadedCount', {
              count: successCount,
            });
            this.errorMessage = this.translation.t('admin.products.errorImagesFailedCount', {
              count: failedCount,
            });
          } else {
            this.statusMessage = '';
            this.errorMessage = this.translation.t('admin.products.errorUploadImagesFormat');
          }

          this.syncProductFromServer(productId);
        },
        error: () => {
          this.statusMessage = '';
          this.errorMessage = this.translation.t('admin.products.errorUploadImages');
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
        this.statusMessage = this.translation.t('admin.products.statusImageUpdated');
        this.syncProductFromServer(productId);
        this.cdr.markForCheck();
      },
      error: () => {
        this.updatingImageIds.delete(image.id);
        this.errorMessage = this.translation.t('admin.products.errorUpdateImage');
        this.cdr.markForCheck();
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
        this.statusMessage = this.translation.t('admin.products.statusImageDeleted');
        this.syncProductFromServer(productId);
        this.cdr.markForCheck();
      },
      error: () => {
        this.deletingImageIds.delete(image.id);
        this.errorMessage = this.translation.t('admin.products.errorDeleteImage');
        this.cdr.markForCheck();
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
    const productId = this.selectedProductId;

    if (this.editingSpecificationId) {
      this.productService.updateSpecification(this.editingSpecificationId, payload).subscribe({
        next: () => {
          this.statusMessage = this.translation.t('admin.products.statusSpecUpdated');
          this.isSavingSpecification = false;
          this.editingSpecificationId = null;
          this.specificationForm.reset({ key: '', value: '' });
          this.syncProductFromServer(productId);
          this.cdr.markForCheck();
        },
        error: () => {
          this.errorMessage = this.translation.t('admin.products.errorUpdateSpec');
          this.isSavingSpecification = false;
          this.cdr.markForCheck();
        },
      });
      return;
    }

    this.productService.addSpecification(productId, payload).subscribe({
      next: () => {
        this.statusMessage = this.translation.t('admin.products.statusSpecAdded');
        this.isSavingSpecification = false;
        this.specificationForm.reset({ key: '', value: '' });
        this.syncProductFromServer(productId);
        this.cdr.markForCheck();
      },
      error: () => {
        this.errorMessage = this.translation.t('admin.products.errorAddSpec');
        this.isSavingSpecification = false;
        this.cdr.markForCheck();
      },
    });
  }

  protected deleteSpecification(specification: ProductSpecification): void {
    const shouldDelete = window.confirm(
      this.translation.t('admin.products.confirmDeleteSpec', { key: specification.key }),
    );
    if (!shouldDelete) {
      return;
    }

    this.clearMessages();
    const productId = this.selectedProductId;
    this.productService.deleteSpecification(specification.id).subscribe({
      next: () => {
        this.statusMessage = this.translation.t('admin.products.statusSpecDeleted');
        if (productId) {
          this.syncProductFromServer(productId);
        }
        this.cdr.markForCheck();
      },
      error: () => {
        this.errorMessage = this.translation.t('admin.products.errorDeleteSpec');
        this.cdr.markForCheck();
      },
    });
  }

  protected getImageUrl(imageUrl: string): string {
    return this.productService.getImageUrl(imageUrl);
  }

  protected onProductSearchInput(event: Event): void {
    this.productSearchTerm = (event.target as HTMLInputElement | null)?.value ?? '';
  }

  protected clearProductSearch(): void {
    this.productSearchTerm = '';
  }

  private loadReferenceData(): void {
    forkJoin({
      categories: this.categoryService.getAll(),
      brands: this.brandService.getAll(),
    }).subscribe(({ categories, brands }) => {
      this.categories = categories;
      this.brands = brands;
      this.cdr.markForCheck();
    });
  }

  private loadProducts(selectedProductId?: number): void {
    this.isLoading = true;

    this.productService.getProducts({ pageSize: 500, sort: 'newest' }).pipe(timeout(12000)).subscribe({
      next: (result) => {
        this.products = result.items;
        this.isLoading = false;

        const targetId = selectedProductId ?? this.selectedProductId;
        if (!targetId) {
          this.cdr.markForCheck();
          return;
        }

        const matchedProduct = this.products.find((product) => product.id === targetId) ?? null;
        if (!matchedProduct) {
          this.startCreateMode();
          this.cdr.markForCheck();
          return;
        }

        this.editProduct(matchedProduct);
        this.cdr.markForCheck();
      },
      error: () => {
        this.isLoading = false;
        this.errorMessage = this.translation.t('admin.products.errorLoadProducts');
        this.cdr.markForCheck();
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
        this.cdr.markForCheck();
      },
      error: () => {
        if (!this.errorMessage) {
          this.errorMessage = this.translation.t('admin.products.errorSyncIncomplete');
        }
        this.cdr.markForCheck();
      },
    });
  }
}
