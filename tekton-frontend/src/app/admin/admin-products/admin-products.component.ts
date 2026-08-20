import { CommonModule } from '@angular/common';
import { Component, ElementRef, OnInit, ViewChild, inject } from '@angular/core';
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

interface ImageUploadResult {
  fileName: string;
  image: ProductImage | null;
  isError: boolean;
}

@Component({
  selector: 'app-admin-products',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './admin-products.component.html',
  styleUrl: './admin-products.component.scss',
})
export class AdminProductsComponent implements OnInit {
  private readonly formBuilder = inject(FormBuilder);
  private readonly productService = inject(ProductService);
  private readonly categoryService = inject(CategoryService);
  private readonly brandService = inject(BrandService);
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
      this.statusMessage = 'Saving product...';

      this.productService.createProduct(payload).subscribe({
        next: (createdProduct) => {
          this.statusMessage = 'Product created successfully.';
          this.isSavingProduct = false;
          this.products = [createdProduct, ...this.products];
          this.editProduct(createdProduct);
        },
        error: () => {
          this.errorMessage = 'Failed to create product. Please try again.';
          this.isSavingProduct = false;
        },
      });
      return;
    }

    const productId = this.selectedProductId;
    this.statusMessage = 'Saving changes...';

    this.productService.updateProduct(productId, payload).subscribe({
      next: () => {
        this.statusMessage = 'Product updated successfully.';
        this.isSavingProduct = false;
        this.syncProductFromServer(productId);
      },
      error: () => {
        this.errorMessage = 'Failed to update product. Please try again.';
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
        this.errorMessage = 'Failed to delete product. Please try again.';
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
            this.errorMessage = 'Failed to upload image(s). Check file format and connection.';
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
        this.syncProductFromServer(productId);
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
        this.syncProductFromServer(productId);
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
    const productId = this.selectedProductId;

    if (this.editingSpecificationId) {
      this.productService.updateSpecification(this.editingSpecificationId, payload).subscribe({
        next: () => {
          this.statusMessage = 'Specification updated successfully.';
          this.isSavingSpecification = false;
          this.editingSpecificationId = null;
          this.specificationForm.reset({ key: '', value: '' });
          this.syncProductFromServer(productId);
        },
        error: () => {
          this.errorMessage = 'Failed to update specification. Please try again.';
          this.isSavingSpecification = false;
        },
      });
      return;
    }

    this.productService.addSpecification(productId, payload).subscribe({
      next: () => {
        this.statusMessage = 'Specification added successfully.';
        this.isSavingSpecification = false;
        this.specificationForm.reset({ key: '', value: '' });
        this.syncProductFromServer(productId);
      },
      error: () => {
        this.errorMessage = 'Failed to add specification. Please try again.';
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
        if (productId) {
          this.syncProductFromServer(productId);
        }
      },
      error: () => {
        this.errorMessage = 'Failed to delete specification. Please try again.';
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
          this.errorMessage = 'Change may have saved, but refresh was not completed. Please reload if needed.';
        }
      },
    });
  }
}
