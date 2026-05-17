import { HttpHeaders } from '@angular/common/http';
import { Injectable, signal } from '@angular/core';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class AdminService {
  private readonly adminAuthStorageKey = 'tekton-admin-authenticated';
  private readonly adminKeyStorageKey = 'tekton-admin-key';
  private readonly isAdminSignal = signal(false);

  constructor() {
    this.restoreSession();
  }

  get isAdmin() {
    return this.isAdminSignal.asReadonly();
  }

  login(rawAdminKey: string): boolean {
    const adminKey = rawAdminKey.trim();
    if (!adminKey) {
      return false;
    }

    const expectedAdminKey = environment.adminLoginKey?.trim();
    if (expectedAdminKey && adminKey !== expectedAdminKey) {
      return false;
    }

    this.persistSession(adminKey);
    this.isAdminSignal.set(true);
    return true;
  }

  logout(): void {
    this.isAdminSignal.set(false);
    if (typeof window === 'undefined') {
      return;
    }

    window.localStorage.removeItem(this.adminAuthStorageKey);
    window.localStorage.removeItem(this.adminKeyStorageKey);
  }

  getAdminHeaders(): HttpHeaders {
    const adminKey = this.getStoredAdminKey();
    if (!adminKey) {
      return new HttpHeaders();
    }

    return new HttpHeaders({
      'X-Admin-Key': adminKey,
    });
  }

  private persistSession(adminKey: string): void {
    if (typeof window === 'undefined') {
      return;
    }

    window.localStorage.setItem(this.adminAuthStorageKey, 'true');
    window.localStorage.setItem(this.adminKeyStorageKey, adminKey);
  }

  private restoreSession(): void {
    if (typeof window === 'undefined') {
      return;
    }

    const isAuthenticated = window.localStorage.getItem(this.adminAuthStorageKey) === 'true';
    const adminKey = window.localStorage.getItem(this.adminKeyStorageKey)?.trim();

    this.isAdminSignal.set(Boolean(isAuthenticated && adminKey));
  }

  private getStoredAdminKey(): string {
    if (typeof window === 'undefined') {
      return '';
    }

    return window.localStorage.getItem(this.adminKeyStorageKey)?.trim() ?? '';
  }
}
