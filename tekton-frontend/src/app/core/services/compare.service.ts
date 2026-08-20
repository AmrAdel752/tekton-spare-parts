import { Injectable, computed, signal } from '@angular/core';
import { Product } from '../models/product.model';

const storageKey = 'tekton-compare-v1';
const maxItems = 3;

@Injectable({ providedIn: 'root' })
export class CompareService {
  private readonly itemsSignal = signal<Product[]>([]);

  readonly items = this.itemsSignal.asReadonly();
  readonly count = computed(() => this.itemsSignal().length);
  readonly isFull = computed(() => this.itemsSignal().length >= maxItems);

  constructor() {
    this.restore();
  }

  has(productId: number): boolean {
    return this.itemsSignal().some((product) => product.id === productId);
  }

  toggle(product: Product): boolean {
    if (this.has(product.id)) {
      this.remove(product.id);
      return true;
    }

    if (this.isFull()) {
      return false;
    }

    this.itemsSignal.update((items) => [...items, product]);
    this.persist();
    return true;
  }

  remove(productId: number): void {
    this.itemsSignal.update((items) => items.filter((item) => item.id !== productId));
    this.persist();
  }

  clear(): void {
    this.itemsSignal.set([]);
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
        this.itemsSignal.set(parsed.slice(0, maxItems));
      }
    } catch {
      window.localStorage.removeItem(storageKey);
    }
  }
}
