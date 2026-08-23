import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Brand } from '../../core/models/brand.model';
import { BrandService } from '../../core/services/brand.service';
import { ProductService } from '../../core/services/product.service';
import { ToastService } from '../../core/services/toast.service';
import { TranslationService } from '../../core/services/translation.service';
import { TranslatePipe } from '../../core/pipes/translate.pipe';

@Component({
  selector: 'app-admin-brands',
  standalone: true,
  imports: [ReactiveFormsModule, TranslatePipe],
  templateUrl: './admin-brands.component.html',
})
export class AdminBrandsComponent implements OnInit {
  private readonly formBuilder = inject(FormBuilder);
  private readonly brandService = inject(BrandService);
  private readonly toastService = inject(ToastService);
  private readonly translation = inject(TranslationService);
  protected readonly productService = inject(ProductService);

  protected readonly brands = signal<Brand[]>([]);
  protected editingId = signal<number | null>(null);

  protected readonly form = this.formBuilder.nonNullable.group({
    name: ['', [Validators.required]],
    logoUrl: [''],
  });

  ngOnInit(): void {
    this.load();
  }

  protected load(): void {
    this.brandService.getAll().subscribe((brands) => this.brands.set(brands));
  }

  protected edit(brand: Brand): void {
    this.editingId.set(brand.id);
    this.form.setValue({ name: brand.name, logoUrl: brand.logoUrl });
  }

  protected cancelEdit(): void {
    this.editingId.set(null);
    this.form.reset({ name: '', logoUrl: '' });
  }

  protected save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const payload = this.form.getRawValue();
    const editingId = this.editingId();
    const onSaved = (): void => {
      this.toastService.success(
        this.translation.t(editingId ? 'admin.brands.toastUpdated' : 'admin.brands.toastCreated'),
      );
      this.cancelEdit();
      this.load();
    };

    if (editingId) {
      this.brandService.update(editingId, payload).subscribe(onSaved);
    } else {
      this.brandService.create(payload).subscribe(onSaved);
    }
  }

  protected uploadLogo(brand: Brand, event: Event): void {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) {
      return;
    }

    this.brandService.uploadLogo(brand.id, file).subscribe({
      next: () => {
        this.toastService.success(this.translation.t('admin.brands.toastLogoUpdated'));
        this.load();
      },
    });
  }

  protected delete(brand: Brand): void {
    const confirmMessage = this.translation.t('admin.brands.confirmDelete', { name: brand.name });
    if (typeof window !== 'undefined' && !window.confirm(confirmMessage)) {
      return;
    }

    this.brandService.delete(brand.id).subscribe({
      next: () => {
        this.toastService.success(this.translation.t('admin.brands.toastDeleted'));
        this.load();
      },
    });
  }
}
