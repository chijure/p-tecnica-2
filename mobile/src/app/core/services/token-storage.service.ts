import { Injectable } from '@angular/core';
import { Preferences } from '@capacitor/preferences';
import { BehaviorSubject } from 'rxjs';

const TOKEN_KEY = 'auth_token';

@Injectable({ providedIn: 'root' })
export class TokenStorageService {
  private tokenSubject = new BehaviorSubject<string | null>(null);

  async loadToken(): Promise<string | null> {
    const result = await Preferences.get({ key: TOKEN_KEY });
    const token = result.value ?? null;
    this.tokenSubject.next(token);
    return token;
  }

  async setToken(token: string): Promise<void> {
    await Preferences.set({ key: TOKEN_KEY, value: token });
    this.tokenSubject.next(token);
  }

  async clear(): Promise<void> {
    await Preferences.remove({ key: TOKEN_KEY });
    this.tokenSubject.next(null);
  }

  tokenChanges() {
    return this.tokenSubject.asObservable();
  }

  get token(): string | null {
    return this.tokenSubject.value;
  }
}
