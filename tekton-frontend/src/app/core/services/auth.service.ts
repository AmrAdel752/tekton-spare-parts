import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthResponse } from '../models/auth.model';

export interface AdminSession {
  username: string;
  displayName: string;
  role: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly apiBaseUrl = environment.apiBaseUrl;

  private readonly accessTokenKey = 'tekton-access-token';
  private readonly refreshTokenKey = 'tekton-refresh-token';
  private readonly sessionKey = 'tekton-admin-session';

  private readonly isAuthenticatedSignal = signal(false);
  private readonly sessionSignal = signal<AdminSession | null>(null);

  constructor() {
    this.restoreSession();
  }

  get isAdmin() {
    return this.isAuthenticatedSignal.asReadonly();
  }

  get session() {
    return this.sessionSignal.asReadonly();
  }

  login(username: string, password: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiBaseUrl}/auth/login`, { username, password }).pipe(
      tap((response) => this.persistSession(response)),
    );
  }

  refresh(): Observable<AuthResponse> {
    const refreshToken = this.getRefreshToken();
    return this.http
      .post<AuthResponse>(`${this.apiBaseUrl}/auth/refresh`, { refreshToken })
      .pipe(tap((response) => this.persistSession(response)));
  }

  logout(): void {
    const refreshToken = this.getRefreshToken();
    if (refreshToken) {
      this.http.post(`${this.apiBaseUrl}/auth/logout`, { refreshToken }).subscribe({ error: () => {} });
    }

    this.isAuthenticatedSignal.set(false);
    this.sessionSignal.set(null);

    if (typeof window === 'undefined') {
      return;
    }

    window.localStorage.removeItem(this.accessTokenKey);
    window.localStorage.removeItem(this.refreshTokenKey);
    window.localStorage.removeItem(this.sessionKey);
  }

  changePassword(currentPassword: string, newPassword: string): Observable<void> {
    return this.http.post<void>(`${this.apiBaseUrl}/auth/change-password`, {
      currentPassword,
      newPassword,
    });
  }

  getAccessToken(): string | null {
    if (typeof window === 'undefined') {
      return null;
    }

    return window.localStorage.getItem(this.accessTokenKey);
  }

  getRefreshToken(): string | null {
    if (typeof window === 'undefined') {
      return null;
    }

    return window.localStorage.getItem(this.refreshTokenKey);
  }

  private persistSession(response: AuthResponse): void {
    this.isAuthenticatedSignal.set(true);
    const session: AdminSession = {
      username: response.username,
      displayName: response.displayName,
      role: response.role,
    };
    this.sessionSignal.set(session);

    if (typeof window === 'undefined') {
      return;
    }

    window.localStorage.setItem(this.accessTokenKey, response.accessToken);
    window.localStorage.setItem(this.refreshTokenKey, response.refreshToken);
    window.localStorage.setItem(this.sessionKey, JSON.stringify(session));
  }

  private restoreSession(): void {
    if (typeof window === 'undefined') {
      return;
    }

    const token = window.localStorage.getItem(this.accessTokenKey);
    const rawSession = window.localStorage.getItem(this.sessionKey);

    if (!token || !rawSession) {
      return;
    }

    try {
      this.sessionSignal.set(JSON.parse(rawSession) as AdminSession);
      this.isAuthenticatedSignal.set(true);
    } catch {
      window.localStorage.removeItem(this.sessionKey);
    }
  }
}
