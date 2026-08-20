import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { QuoteRequest, QuoteRequestPayload, QuoteStatus } from '../models/quote-request.model';

@Injectable({ providedIn: 'root' })
export class QuoteRequestService {
  private readonly http = inject(HttpClient);
  private readonly apiBaseUrl = environment.apiBaseUrl;

  create(payload: QuoteRequestPayload): Observable<{ id: number }> {
    return this.http.post<{ id: number }>(`${this.apiBaseUrl}/quote-requests`, payload);
  }

  getAll(status?: QuoteStatus): Observable<QuoteRequest[]> {
    const params = status ? { status } : undefined;
    return this.http.get<QuoteRequest[]>(`${this.apiBaseUrl}/quote-requests`, { params });
  }

  getById(id: number): Observable<QuoteRequest> {
    return this.http.get<QuoteRequest>(`${this.apiBaseUrl}/quote-requests/${id}`);
  }

  updateStatus(id: number, status: QuoteStatus): Observable<void> {
    return this.http.put<void>(`${this.apiBaseUrl}/quote-requests/${id}/status`, { status });
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiBaseUrl}/quote-requests/${id}`);
  }
}
