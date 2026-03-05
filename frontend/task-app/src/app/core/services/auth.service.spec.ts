import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { Router } from '@angular/router';
import { AuthService } from './auth.service';
import { environment } from '../../../environments/environment';

describe('AuthService', () => {
  let service: AuthService;
  let httpMock: HttpTestingController;
  let navigateSpy: jasmine.Spy;

  beforeEach(() => {
    navigateSpy = jasmine.createSpy('navigateByUrl');

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        AuthService,
        { provide: Router, useValue: { navigateByUrl: navigateSpy } },
      ],
    });

    service = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);
    localStorage.clear();
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  it('should store token from data.token on login and set user later via /me', () => {
    service.login({ email: 'a@test.com', password: 'secret' }).subscribe();

    const req = httpMock.expectOne(`${environment.apiBaseUrl}/login`);
    req.flush({ data: { token: 'abc123' } });
    const meReq = httpMock.expectOne(`${environment.apiBaseUrl}/me`);
    meReq.flush({ id: 1, name: 'Test', email: 'a@test.com' });

    expect(localStorage.getItem('tasker_token')).toBe('abc123');
  });

  it('should call logout when /me fails during restoreSession', () => {
    localStorage.setItem('tasker_token', 'restore');

    // crear instancia nueva para disparar restoreSession (constructor)
    service = TestBed.inject(AuthService);

    const meReq = httpMock.expectOne(`${environment.apiBaseUrl}/me`);
    meReq.flush({}, { status: 401, statusText: 'Unauthorized' });

    expect(localStorage.getItem('tasker_token')).toBeNull();
    expect(navigateSpy).toHaveBeenCalledWith('/login');
  });

  it('logout should clear token and navigate to login', () => {
    localStorage.setItem('tasker_token', 'bye');

    service.logout();

    expect(localStorage.getItem('tasker_token')).toBeNull();
    expect(navigateSpy).toHaveBeenCalledWith('/login');
  });
});
