import { TestBed } from '@angular/core/testing';
import { Router, Route, UrlSegment } from '@angular/router';
import { guestGuard } from './guest.guard';
import { AuthService } from '../services/auth.service';

describe('guestGuard', () => {
  let routerSpy: jasmine.Spy;
  const dummyRoute = {} as Route;
  const dummySegments: UrlSegment[] = [];

  beforeEach(() => {
    routerSpy = jasmine.createSpy('navigateByUrl');

    TestBed.configureTestingModule({
      providers: [
        { provide: AuthService, useValue: { isAuthenticated: () => false } },
        { provide: Router, useValue: { navigateByUrl: routerSpy } },
      ],
    });
  });

  it('should block authenticated users', () => {
    TestBed.overrideProvider(AuthService, { useValue: { isAuthenticated: () => true } });
    const result = TestBed.runInInjectionContext(() => guestGuard(dummyRoute, dummySegments));
    expect(result).toBeFalse();
    expect(routerSpy).toHaveBeenCalledWith('/tasks');
  });

  it('should allow guests', () => {
    const result = TestBed.runInInjectionContext(() => guestGuard(dummyRoute, dummySegments));
    expect(result).toBeTrue();
  });
});
