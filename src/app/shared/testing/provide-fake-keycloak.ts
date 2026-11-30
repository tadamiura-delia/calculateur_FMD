import { Provider } from '@angular/core';
import Keycloak from 'keycloak-js';

/** Utilisateur simulé par {@link provideFakeKeycloak}. */
export interface FakeKeycloakUser {
  username: string;
  roles: readonly string[];
}

/** Faux client Keycloak pour les tests : aucun appel réseau, utilisateur déjà connecté. */
export class FakeKeycloak {
  readonly authenticated = true;
  readonly tokenParsed: Record<string, unknown>;
  logoutCalls = 0;

  constructor(private readonly user: FakeKeycloakUser) {
    this.tokenParsed = {
      preferred_username: user.username,
      realm_access: { roles: [...user.roles] },
    };
  }

  hasRealmRole(role: string): boolean {
    return this.user.roles.includes(role);
  }

  logout(): Promise<void> {
    this.logoutCalls++;
    return Promise.resolve();
  }
}

export function provideFakeKeycloak(
  user: FakeKeycloakUser = { username: 'alice', roles: ['user'] },
): Provider {
  return { provide: Keycloak, useValue: new FakeKeycloak(user) };
}
