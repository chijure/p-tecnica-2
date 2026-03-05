import { TestBed } from '@angular/core/testing';
import { Router, Route, UrlSegment } from '@angular/router';
import { authGuard } from './auth.guard';
import { AuthService } from '../services/auth.service';

describe('authGuard', () => {
  let routerSpy: jasmine.Spy;

  beforeEach(() => {
    routerSpy = jasmine.createSpy('navigateByUrl');

    TestBed.configureTestingModule({
      providers: [
        { provide: AuthService, useValue: { token: null } },
        { provide: Router, useValue: { navigateByUrl: routerSpy } },
      ],
    });
  });

  const dummyRoute = {} as Route;
  const dummySegments: UrlSegment[] = [];

  it('should allow when token exists', () => {
    TestBed.overrideProvider(AuthService, { useValue: { token: 'abc' } });
    const result = TestBed.runInInjectionContext(() => authGuard(dummyRoute, dummySegments));
    expect(result).toBeTrue();
  });

  it('should redirect to /login when no token', () => {
    const result = TestBed.runInInjectionContext(() => authGuard(dummyRoute, dummySegments));
    expect(result).toBeFalse();
    expect(routerSpy).toHaveBeenCalledWith('/login');
  });
});
