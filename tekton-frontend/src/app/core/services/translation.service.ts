import { Injectable, computed, signal } from '@angular/core';
import { ar } from '../i18n/ar';
import { en, TranslationDictionary } from '../i18n/en';

export type AppLanguage = 'en' | 'ar';

const dictionaries: Record<AppLanguage, TranslationDictionary> = { en, ar };
const storageKey = 'tekton-lang';

@Injectable({ providedIn: 'root' })
export class TranslationService {
  private readonly langSignal = signal<AppLanguage>('en');

  readonly lang = this.langSignal.asReadonly();
  readonly dir = computed(() => (this.langSignal() === 'ar' ? 'rtl' : 'ltr'));
  readonly isRtl = computed(() => this.langSignal() === 'ar');

  constructor() {
    this.restore();
  }

  setLang(lang: AppLanguage): void {
    this.langSignal.set(lang);
    this.applyDocumentAttributes(lang);

    if (typeof window !== 'undefined') {
      window.localStorage.setItem(storageKey, lang);
    }
  }

  toggle(): void {
    this.setLang(this.langSignal() === 'en' ? 'ar' : 'en');
  }

  /** Looks up a dot-notated key, e.g. "nav.home", with optional {param} interpolation. */
  t(key: string, params?: Record<string, string | number>): string {
    const dict = dictionaries[this.langSignal()];
    const value = key.split('.').reduce<unknown>((acc, part) => {
      if (acc && typeof acc === 'object' && part in acc) {
        return (acc as Record<string, unknown>)[part];
      }
      return undefined;
    }, dict);

    let result = typeof value === 'string' ? value : key;

    if (params) {
      for (const [paramKey, paramValue] of Object.entries(params)) {
        result = result.replace(`{${paramKey}}`, String(paramValue));
      }
    }

    return result;
  }

  private restore(): void {
    if (typeof window === 'undefined') {
      this.applyDocumentAttributes('en');
      return;
    }

    const stored = window.localStorage.getItem(storageKey);
    const lang: AppLanguage = stored === 'ar' ? 'ar' : 'en';
    this.langSignal.set(lang);
    this.applyDocumentAttributes(lang);
  }

  private applyDocumentAttributes(lang: AppLanguage): void {
    if (typeof document === 'undefined') {
      return;
    }

    document.documentElement.setAttribute('lang', lang);
    document.documentElement.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
  }
}
