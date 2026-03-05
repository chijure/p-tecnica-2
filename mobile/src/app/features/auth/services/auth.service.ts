import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, catchError, map, of, switchMap, tap } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { User } from '../../../core/models/user.model';
import { TokenStorageService } from '../../../core/services/token-storage.service';
import { ApiResponse } from '../../../core/models/api-response.model';

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  password_confirmation: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly api = environment.apiBaseUrl;
  private userSubject = new BehaviorSubject<User | null>(null);

  constructor(private http: HttpClient, private tokenStorage: TokenStorageService) {}

  userChanges(): Observable<User | null> {
    return this.userSubject.asObservable();
  }

  get currentUser(): User | null {
    return this.userSubject.value;
  }

  async restoreSession(): Promise<void> {
    const token = await this.tokenStorage.loadToken();
    if (token) {
      this.getMe().subscribe();
    }
  }

  login(payload: LoginPayload): Observable<User> {
    return this.http.post<ApiResponse<{ token: string; token_type: string; expires_in?: number }>>(`${this.api}/login`, payload).pipe(
      switchMap(async res => {
        await this.tokenStorage.setToken(res.data.token);
        return true;
      }),
      switchMap(() => this.getMe()),
      map(user => user as User)
    );
  }

  register(payload: RegisterPayload): Observable<User> {
    return this.http.post<ApiResponse<{ token: string; token_type: string; expires_in?: number }>>(`${this.api}/register`, payload).pipe(
      switchMap(async res => {
        await this.tokenStorage.setToken(res.data.token);
        return true;
      }),
      switchMap(() => this.getMe()),
      map(user => user as User)
    );
  }

  getMe(): Observable<User | null> {
    return this.http.get<User>(`${this.api}/me`).pipe(
      tap(user => this.userSubject.next(user)),
      catchError(() => {
        this.userSubject.next(null);
        this.tokenStorage.clear();
        return of(null);
      })
    );
  }

  async logout(): Promise<void> {
    await this.tokenStorage.clear();
    this.userSubject.next(null);
  }

  isAuthenticated(): boolean {
    return !!this.tokenStorage.token;
  }
}
