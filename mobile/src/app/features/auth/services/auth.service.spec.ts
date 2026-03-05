import { TestBed, fakeAsync, tick, flushMicrotasks } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { AuthService, LoginPayload } from './auth.service';
import { TokenStorageService } from '../../../core/services/token-storage.service';
import { environment } from '../../../../environments/environment';

class TokenStorageMock {
  token: string | null = null;
  async loadToken() {
    return this.token;
  }
  async setToken(val: string) {
    this.token = val;
  }
  async clear() {
    this.token = null;
  }
}

describe('AuthService', () => {
  let service: AuthService;
  let httpMock: HttpTestingController;
  let tokenStorage: TokenStorageMock;

  beforeEach(() => {
    tokenStorage = new TokenStorageMock();
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [{ provide: TokenStorageService, useValue: tokenStorage }]
    });
    service = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('debe realizar login y guardar el token', fakeAsync(() => {
    const payload: LoginPayload = { email: 'test@example.com', password: 'secret' };
    let resultUser: any;

    service.login(payload).subscribe(user => (resultUser = user));

    const reqLogin = httpMock.expectOne(`${environment.apiBaseUrl}/login`);
    reqLogin.flush({ data: { token: 'abc123', token_type: 'bearer', expires_in: 3600 } });

    // el switchMap a getMe es async; resolvemos la promesa
    flushMicrotasks();
    const reqMe = httpMock.expectOne(`${environment.apiBaseUrl}/me`);
    reqMe.flush({ id: 1, name: 'Tester', email: 'test@example.com' });

    expect(tokenStorage.token).toBe('abc123');
    expect(resultUser.email).toBe('test@example.com');
  }));

  it('debe limpiar sesión en getMe cuando da 401', fakeAsync(() => {
    tokenStorage.token = 'badtoken';
    let response: any;

    service.getMe().subscribe(res => (response = res));

    const req = httpMock.expectOne(`${environment.apiBaseUrl}/me`);
    req.flush({}, { status: 401, statusText: 'Unauthorized' });

    expect(response).toBeNull();
    expect(tokenStorage.token).toBeNull();
  }));
});
