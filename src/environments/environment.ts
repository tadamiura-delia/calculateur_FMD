/**
 * Configuration par défaut : développement local (`ng serve`) et tests.
 * Keycloak tourne dans le docker compose de prime-transport-api, sur le port 8180.
 */
export const environment = {
  keycloakUrl: 'http://localhost:8180',
};
