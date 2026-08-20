import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ContactMessage, ContactMessagePayload } from '../models/auth.model';

@Injectable({ providedIn: 'root' })
export class ContactService {
  private readonly http = inject(HttpClient);
  private readonly apiBaseUrl = environment.apiBaseUrl;

  send(payload: ContactMessagePayload): Observable<{ id: number }> {
    return this.http.post<{ id: number }>(`${this.apiBaseUrl}/contact`, payload);
  }

  getAll(): Observable<ContactMessage[]> {
    return this.http.get<ContactMessage[]>(`${this.apiBaseUrl}/contact`);
  }

  markRead(id: number): Observable<void> {
    return this.http.put<void>(`${this.apiBaseUrl}/contact/${id}/read`, {});
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiBaseUrl}/contact/${id}`);
  }
}
