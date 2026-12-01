import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import {
  AutoRefreshTokenService,
  createInterceptorCondition,
  INCLUDE_BEARER_TOKEN_INTERCEPTOR_CONFIG,
  IncludeBearerTokenCondition,
  includeBearerTokenInterceptor,
  provideKeycloak,
  UserActivityService,
  withAutoRefreshToken,
} from 'keycloak-angular';
import { environment } from '../environments/environment';
import { routes } from './app.routes';

/** Le jeton n'est ajouté qu'aux appels de notre API (URL relatives `/api/...`). */
const apiCondition = createInterceptorCondition<IncludeBearerTokenCondition>({
  urlPattern: /^\/api(\/.*)?$/i,
  bearerPrefix: 'Bearer',
});

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideKeycloak({
      config: {
        url: environment.keycloakUrl,
        realm: 'prime-transport',
        clientId: 'angular-front',
      },
      initOptions: {
        // Toute l'application exige un utilisateur connecté.
        onLoad: 'login-required',
        pkceMethod: 'S256',
      },
      features: [
        // Le jeton expire au bout de 5 minutes : on le renouvelle tant que l'utilisateur est actif.
        // Inactif, on ne le déconnecte pas (pas de saisie perdue) ; le prochain appel à l'API
        // renouvellera le jeton tant que la session Keycloak est ouverte.
        withAutoRefreshToken({ onInactivityTimeout: 'none' }),
      ],
      providers: [AutoRefreshTokenService, UserActivityService],
    }),
    { provide: INCLUDE_BEARER_TOKEN_INTERCEPTOR_CONFIG, useValue: [apiCondition] },
    provideHttpClient(withInterceptors([includeBearerTokenInterceptor])),
    provideRouter(routes),
  ],
};
