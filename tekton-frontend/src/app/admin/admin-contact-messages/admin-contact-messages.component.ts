import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { ContactMessage } from '../../core/models/auth.model';
import { ContactService } from '../../core/services/contact.service';
import { ToastService } from '../../core/services/toast.service';
import { EmptyStateComponent } from '../../shared/ui/empty-state/empty-state.component';
import { SkeletonComponent } from '../../shared/ui/skeleton/skeleton.component';

@Component({
  selector: 'app-admin-contact-messages',
  standalone: true,
  imports: [DatePipe, EmptyStateComponent, SkeletonComponent],
  templateUrl: './admin-contact-messages.component.html',
})
export class AdminContactMessagesComponent implements OnInit {
  private readonly contactService = inject(ContactService);
  private readonly toastService = inject(ToastService);

  protected readonly messages = signal<ContactMessage[]>([]);
  protected readonly isLoading = signal(true);
  protected readonly expandedId = signal<number | null>(null);

  ngOnInit(): void {
    this.contactService.getAll().subscribe({
      next: (messages) => {
        this.messages.set(messages);
        this.isLoading.set(false);
      },
      error: () => this.isLoading.set(false),
    });
  }

  protected open(message: ContactMessage): void {
    this.expandedId.update((current) => (current === message.id ? null : message.id));
    if (!message.isRead) {
      this.contactService.markRead(message.id).subscribe(() => {
        this.messages.update((current) =>
          current.map((item) => (item.id === message.id ? { ...item, isRead: true } : item)),
        );
      });
    }
  }

  protected deleteMessage(message: ContactMessage): void {
    if (typeof window !== 'undefined' && !window.confirm('Delete this message?')) {
      return;
    }

    this.contactService.delete(message.id).subscribe({
      next: () => {
        this.messages.update((current) => current.filter((item) => item.id !== message.id));
        this.toastService.success('Message deleted.');
      },
    });
  }
}
