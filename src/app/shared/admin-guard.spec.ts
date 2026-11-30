import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  provideRouter,
  Router,
  RouterStateSnapshot,
  UrlTree,
} from '@angular/router';
import { ToasterService } from '../toaster/toaster-service';
import { adminGuard } from './admin-guard';
import { FakeKeycloakUser, provideFakeKeycloak } from './testing/provide-fake-keycloak';

function runGuard(user: FakeKeycloakUser) {
  TestBed.configureTestingModule({ providers: [provideRouter([]), provideFakeKeycloak(user)] });
  return TestBed.runInInjectionContext(() =>
    adminGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot),
  );
}

describe('adminGuard', () => {
  it('should let an admin through', () => {
    expect(runGuard({ username: 'bob', roles: ['user', 'admin'] })).toBe(true);
    expect(TestBed.inject(ToasterService).toasts()).toEqual([]);
  });

  it('should send a simple user back home with an error message', () => {
    const result = runGuard({ username: 'alice', roles: ['user'] });

    const router = TestBed.inject(Router);
    expect(result instanceof UrlTree).toBe(true);
    expect(router.serializeUrl(result as UrlTree)).toBe('/');
    expect(TestBed.inject(ToasterService).toasts().map((t) => [t.type, t.message])).toEqual([
      ['error', 'Accès réservé aux administrateurs.'],
    ]);
  });
});
