import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ToastService } from '../services/toast.service';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const toastService = inject(ToastService);
  const isApiRequest = req.url.startsWith(environment.apiBaseUrl);

  return next(req).pipe(
    catchError((error: unknown) => {
      if (isApiRequest && error instanceof HttpErrorResponse && error.status !== 401) {
        const message = extractMessage(error);
        toastService.error(message);
      }

      return throwError(() => error);
    }),
  );
};

function extractMessage(error: HttpErrorResponse): string {
  if (error.status === 0) {
    return 'Cannot reach the server. Please check your connection.';
  }

  if (error.status === 429) {
    return 'Too many requests — please slow down and try again shortly.';
  }

  const body = error.error;
  if (typeof body === 'string' && body.trim()) {
    return body;
  }

  if (body?.message) {
    return body.message;
  }

  if (body?.title) {
    return body.title;
  }

  if (body?.errors) {
    const firstError = Object.values(body.errors as Record<string, string[]>)[0]?.[0];
    if (firstError) {
      return firstError;
    }
  }

  return 'Something went wrong. Please try again.';
}
