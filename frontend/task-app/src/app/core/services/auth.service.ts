import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { tap } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { STORAGE_KEYS } from '../constants/storage.constants';
import { AuthResponse } from '../models/auth-response.model';
import { User } from '../models/user.model';

interface Credentials {
  email: string;
  password: string;
}

interface RegisterPayload extends Credentials {
  name: string;
  password_confirmation: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);

  private readonly userSignal = signal<User | null>(null);
  readonly currentUser = this.userSignal.asReadonly();
  readonly isAuthenticated = computed(() => !!this.userSignal() || !!this.token);

  constructor() {
    this.restoreSession();
  }

  login(payload: Credentials) {
    return this.http
      .post<AuthResponse>(`${environment.apiBaseUrl}/login`, payload)
      .pipe(tap((res) => this.handleAuthSuccess(res)));
  }

  register(payload: RegisterPayload) {
    return this.http
      .post<AuthResponse>(`${environment.apiBaseUrl}/register`, payload)
      .pipe(tap((res) => this.handleAuthSuccess(res)));
  }

  loadProfile() {
    return this.http.get<User>(`${environment.apiBaseUrl}/me`).pipe(tap((user) => this.userSignal.set(user)));
  }

  logout() {
    localStorage.removeItem(STORAGE_KEYS.token);
    this.userSignal.set(null);
    this.router.navigateByUrl('/login');
  }

  get token(): string | null {
    return localStorage.getItem(STORAGE_KEYS.token);
  }

  private handleAuthSuccess(res: AuthResponse) {
    const token = res.data?.token ?? res.token;
    if (token) {
      localStorage.setItem(STORAGE_KEYS.token, token);
    }

    // Si el backend no envía usuario en la respuesta, obtenerlo de /me
    const user = res.data?.user ?? res.user;
    if (user) {
      this.userSignal.set(user);
    } else {
      this.loadProfile().subscribe({
        error: () => this.logout(),
      });
    }
  }

  private restoreSession() {
    const token = this.token;
    if (!token) {
      this.router.navigateByUrl('/login');
      return;
    }

    this.loadProfile().subscribe({
      error: () => this.logout(),
    });
  }
}
