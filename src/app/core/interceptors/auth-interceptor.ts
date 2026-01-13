import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler } from '@angular/common/http';
import { TokenStorage } from '../auth/token.storage';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  constructor(private storage: TokenStorage) {}

  intercept(req: HttpRequest<any>, next: HttpHandler) {
    const token = this.storage.getToken();
    if (!token) return next.handle(req);

    const authReq = req.clone({
      setHeaders: { Authorization: `Bearer ${token}` }
    });
    return next.handle(authReq);
  }
}
