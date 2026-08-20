import { Injectable, computed, signal } from '@angular/core';
import { Product } from '../models/product.model';

export interface QuoteCartLine {
  product: Product;
  quantity: number;
  note?: string;
}

const storageKey = 'tekton-quote-cart-v1';

@Injectable({ providedIn: 'root' })
export class QuoteCartService {
  private readonly linesSignal = signal<QuoteCartLine[]>([]);

  readonly lines = this.linesSignal.asReadonly();
  readonly count = computed(() => this.linesSignal().reduce((sum, line) => sum + line.quantity, 0));
  readonly isEmpty = computed(() => this.linesSignal().length === 0);

  constructor() {
    this.restore();
  }

  has(productId: number): boolean {
    return this.linesSignal().some((line) => line.product.id === productId);
  }

  add(product: Product, quantity = 1): void {
    this.linesSignal.update((lines) => {
      const existing = lines.find((line) => line.product.id === product.id);
      if (existing) {
        return lines.map((line) =>
          line.product.id === product.id ? { ...line, quantity: line.quantity + quantity } : line,
        );
      }
      return [...lines, { product, quantity }];
    });
    this.persist();
  }

  updateQuantity(productId: number, quantity: number): void {
    if (quantity < 1) {
      this.remove(productId);
      return;
    }

    this.linesSignal.update((lines) =>
      lines.map((line) => (line.product.id === productId ? { ...line, quantity } : line)),
    );
    this.persist();
  }

  remove(productId: number): void {
    this.linesSignal.update((lines) => lines.filter((line) => line.product.id !== productId));
    this.persist();
  }

  clear(): void {
    this.linesSignal.set([]);
    this.persist();
  }

  private persist(): void {
    if (typeof window === 'undefined') {
      return;
    }

    window.localStorage.setItem(storageKey, JSON.stringify(this.linesSignal()));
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
      const parsed = JSON.parse(raw) as QuoteCartLine[];
      if (Array.isArray(parsed)) {
        this.linesSignal.set(parsed);
      }
    } catch {
      window.localStorage.removeItem(storageKey);
    }
  }
}
