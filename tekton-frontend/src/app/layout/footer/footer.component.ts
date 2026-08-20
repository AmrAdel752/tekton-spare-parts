import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { NewsletterService } from '../../core/services/newsletter.service';
import { ToastService } from '../../core/services/toast.service';
import { TranslationService } from '../../core/services/translation.service';
import { TranslatePipe } from '../../core/pipes/translate.pipe';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [RouterLink, FormsModule, TranslatePipe],
  templateUrl: './footer.component.html',
  styleUrl: './footer.component.scss',
})
export class FooterComponent {
  private readonly newsletterService = inject(NewsletterService);
  private readonly toastService = inject(ToastService);
  protected readonly translation = inject(TranslationService);

  protected readonly year = new Date().getFullYear();
  protected email = '';
  protected isSubscribing = signal(false);

  protected subscribe(): void {
    const value = this.email.trim();
    if (!value || this.isSubscribing()) {
      return;
    }

    this.isSubscribing.set(true);
    this.newsletterService.subscribe(value).subscribe({
      next: (response) => {
        this.isSubscribing.set(false);
        const isAlready = response.message?.toLowerCase().includes('already');
        this.toastService.success(
          this.translation.t(isAlready ? 'newsletter.alreadySubscribed' : 'newsletter.success'),
        );
        this.email = '';
      },
      error: () => {
        this.isSubscribing.set(false);
      },
    });
  }
}
