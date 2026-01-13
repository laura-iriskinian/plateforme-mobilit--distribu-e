import { Injectable } from '@angular/core';
import { tap } from 'rxjs/operators';
import { GatewayApiService } from '../api/gateway-api.service';
import { TokenStorage } from './token.storage';
import { Role, User } from '../api/models';

@Injectable({ providedIn: 'root' })
export class AuthService {
  constructor(
    private api: GatewayApiService,
    private storage: TokenStorage
  ) {}

  login(email: string, password: string) {
    return this.api.post<{ token: string; user: User }>(`/auth/login`, { email, password })
      .pipe(tap(res => this.storage.set(res.token, res.user.role)));
  }

  register(email: string, password: string, role: Role = 'client') {
    return this.api.post<{ token: string; user: User }>(`/auth/register`, { email, password, role })
      .pipe(tap(res => this.storage.set(res.token, res.user.role)));
  }

  logout() { this.storage.clear(); }

  isAuthenticated(): boolean { return !!this.storage.getToken(); }
  role(): Role | null { return (this.storage.getRole() as Role) ?? null; }
}
