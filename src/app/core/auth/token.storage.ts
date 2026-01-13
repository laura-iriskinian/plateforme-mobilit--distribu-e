import { Injectable } from '@angular/core';

const TOKEN_KEY = 'auth_token';
const ROLE_KEY = 'auth_role';

@Injectable({ providedIn: 'root' })
export class TokenStorage {
  set(token: string, role: string) {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(ROLE_KEY, role);
  }
  clear() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(ROLE_KEY);
  }
  getToken() { return localStorage.getItem(TOKEN_KEY); }
  getRole() { return localStorage.getItem(ROLE_KEY); }
}
