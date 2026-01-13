import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpErrorResponse } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';
import { ErrorService } from '../errors/errors.service';
import { ApiError } from '../api/models';

@Injectable()
export class ErrorInterceptor implements HttpInterceptor {
  constructor(private errors: ErrorService) {}

  intercept(req: HttpRequest<any>, next: HttpHandler) {
    return next.handle(req).pipe(
      catchError((e: HttpErrorResponse) => {
        const normalized: ApiError = this.normalize(e);
        this.errors.push(normalized);
        return throwError(() => normalized);
      })
    );
  }

  private normalize(e: HttpErrorResponse): ApiError {
    // On suppose que le Gateway renvoie { code, message, details }
    const body: any = e.error;
    if (body?.code && body?.message) return body;
    return {
      code: 'HTTP_ERROR',
      message: e.message || 'Une erreur est survenue.',
      details: { status: e.status, url: e.url }
    };
  }
}
