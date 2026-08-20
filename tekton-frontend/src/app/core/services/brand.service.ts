import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Brand, BrandPayload } from '../models/brand.model';

@Injectable({ providedIn: 'root' })
export class BrandService {
  private readonly http = inject(HttpClient);
  private readonly apiBaseUrl = environment.apiBaseUrl;

  getAll(): Observable<Brand[]> {
    return this.http.get<Brand[]>(`${this.apiBaseUrl}/brands`);
  }

  create(payload: BrandPayload): Observable<Brand> {
    return this.http.post<Brand>(`${this.apiBaseUrl}/brands`, payload);
  }

  update(id: number, payload: BrandPayload): Observable<void> {
    return this.http.put<void>(`${this.apiBaseUrl}/brands/${id}`, payload);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiBaseUrl}/brands/${id}`);
  }

  uploadLogo(id: number, file: File): Observable<Brand> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post<Brand>(`${this.apiBaseUrl}/brands/${id}/logo`, formData);
  }
}
