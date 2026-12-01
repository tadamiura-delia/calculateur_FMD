/**
 * Configuration de recette (`ng build --configuration recette`), remplace `environment.ts`.
 * Keycloak est servi sur la même origine que le front, sous `/auth` (reverse proxy Caddy) :
 * une URL relative suffit, l'image ne dépend donc pas du nom de domaine.
 */
export const environment = {
  keycloakUrl: '/auth',
};
