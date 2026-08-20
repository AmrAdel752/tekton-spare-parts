import { Injectable, signal } from '@angular/core';

export type ThemeMode = 'dark' | 'light';

const storageKey = 'tekton-theme';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly themeSignal = signal<ThemeMode>('dark');

  readonly theme = this.themeSignal.asReadonly();

  constructor() {
    this.restore();
  }

  toggle(): void {
    this.set(this.themeSignal() === 'dark' ? 'light' : 'dark');
  }

  set(theme: ThemeMode): void {
    this.themeSignal.set(theme);
    this.apply(theme);

    if (typeof window !== 'undefined') {
      window.localStorage.setItem(storageKey, theme);
    }
  }

  private restore(): void {
    if (typeof window === 'undefined') {
      return;
    }

    const stored = window.localStorage.getItem(storageKey);
    if (stored === 'dark' || stored === 'light') {
      this.themeSignal.set(stored);
      this.apply(stored);
      return;
    }

    const prefersLight = window.matchMedia?.('(prefers-color-scheme: light)').matches ?? false;
    const theme: ThemeMode = prefersLight ? 'light' : 'dark';
    this.themeSignal.set(theme);
    this.apply(theme);
  }

  private apply(theme: ThemeMode): void {
    if (typeof document === 'undefined') {
      return;
    }

    document.documentElement.setAttribute('data-theme', theme);
  }
}
