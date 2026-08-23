import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Category } from '../../core/models/category.model';
import { CategoryService } from '../../core/services/category.service';
import { ToastService } from '../../core/services/toast.service';
import { TranslationService } from '../../core/services/translation.service';
import { TranslatePipe } from '../../core/pipes/translate.pipe';

@Component({
  selector: 'app-admin-categories',
  standalone: true,
  imports: [ReactiveFormsModule, TranslatePipe],
  templateUrl: './admin-categories.component.html',
})
export class AdminCategoriesComponent implements OnInit {
  private readonly formBuilder = inject(FormBuilder);
  private readonly categoryService = inject(CategoryService);
  private readonly toastService = inject(ToastService);
  private readonly translation = inject(TranslationService);

  protected readonly categories = signal<Category[]>([]);
  protected editingId = signal<number | null>(null);

  protected readonly form = this.formBuilder.nonNullable.group({
    name: ['', [Validators.required]],
    nameAr: [''],
    slug: [''],
    iconUrl: [''],
  });

  ngOnInit(): void {
    this.load();
  }

  protected load(): void {
    this.categoryService.getAll().subscribe((categories) => this.categories.set(categories));
  }

  protected edit(category: Category): void {
    this.editingId.set(category.id);
    this.form.setValue({
      name: category.name,
      nameAr: category.nameAr,
      slug: category.slug,
      iconUrl: category.iconUrl,
    });
  }

  protected cancelEdit(): void {
    this.editingId.set(null);
    this.form.reset({ name: '', nameAr: '', slug: '', iconUrl: '' });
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
        this.translation.t(editingId ? 'admin.categories.toastUpdated' : 'admin.categories.toastCreated'),
      );
      this.cancelEdit();
      this.load();
    };

    if (editingId) {
      this.categoryService.update(editingId, payload).subscribe(onSaved);
    } else {
      this.categoryService.create(payload).subscribe(onSaved);
    }
  }

  protected delete(category: Category): void {
    const confirmMessage = this.translation.t('admin.categories.confirmDelete', { name: category.name });
    if (typeof window !== 'undefined' && !window.confirm(confirmMessage)) {
      return;
    }

    this.categoryService.delete(category.id).subscribe({
      next: () => {
        this.toastService.success(this.translation.t('admin.categories.toastDeleted'));
        this.load();
      },
    });
  }
}
