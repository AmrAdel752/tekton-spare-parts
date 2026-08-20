import { Injectable, computed, signal } from '@angular/core';
import { Product } from '../models/product.model';

const storageKey = 'tekton-wishlist-v1';

@Injectable({ providedIn: 'root' })
export class WishlistService {
  private readonly itemsSignal = signal<Product[]>([]);

  readonly items = this.itemsSignal.asReadonly();
  readonly count = computed(() => this.itemsSignal().length);

  constructor() {
    this.restore();
  }

  has(productId: number): boolean {
    return this.itemsSignal().some((product) => product.id === productId);
  }

  toggle(product: Product): void {
    if (this.has(product.id)) {
      this.remove(product.id);
    } else {
      this.add(product);
    }
  }

  add(product: Product): void {
    if (this.has(product.id)) {
      return;
    }
    this.itemsSignal.update((items) => [...items, product]);
    this.persist();
  }

  remove(productId: number): void {
    this.itemsSignal.update((items) => items.filter((item) => item.id !== productId));
    this.persist();
  }

  private persist(): void {
    if (typeof window === 'undefined') {
      return;
    }
    window.localStorage.setItem(storageKey, JSON.stringify(this.itemsSignal()));
  }

  private restore(): void {
    if (typeof window === 'undefined') {
      return;
    }

    const raw = window.localStorage.getItem(storageKey);
    if (!raw) {
      return;
    }

    try {
      const parsed = JSON.parse(raw) as Product[];
      if (Array.isArray(parsed)) {
        this.itemsSignal.set(parsed);
      }
    } catch {
      window.localStorage.removeItem(storageKey);
    }
  }
}
