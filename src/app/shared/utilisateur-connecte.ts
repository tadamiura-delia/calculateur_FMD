import { DOCUMENT, inject, Service } from '@angular/core';
import Keycloak from 'keycloak-js';

/** Rôle de realm Keycloak qui donne accès à l'administration des référentiels. */
export const ROLE_ADMIN = 'admin';

/**
 * Utilisateur connecté via Keycloak.
 *
 * L'application démarre en `login-required` : quand ce service est créé,
 * l'utilisateur est toujours authentifié et son jeton est disponible.
 */
@Service()
export class UtilisateurConnecte {
  private readonly keycloak = inject(Keycloak);
  private readonly document = inject(DOCUMENT);

  /** Identifiant de connexion (`preferred_username` du jeton). */
  readonly nom: string = this.keycloak.tokenParsed?.['preferred_username'] ?? '';

  readonly isAdmin = this.keycloak.hasRealmRole(ROLE_ADMIN);

  /** Libellé du profil affiché dans l'en-tête. */
  readonly profil = this.isAdmin ? 'Administrateur' : 'Utilisateur';

  /** Ferme la session Keycloak puis revient sur la page d'accueil. */
  logout(): Promise<void> {
    return this.keycloak.logout({ redirectUri: `${this.document.location.origin}/` });
  }
}
