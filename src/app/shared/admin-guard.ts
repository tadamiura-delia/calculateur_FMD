import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { ToasterService } from '../toaster/toaster-service';
import { UtilisateurConnecte } from './utilisateur-connecte';

/**
 * Réserve une route aux administrateurs. Les autres utilisateurs reviennent à
 * l'accueil avec un message d'erreur.
 *
 * C'est un confort d'interface : la vraie protection est côté API, qui répond
 * 403 aux routes `/api/admin/...` sans le rôle `admin`.
 */
export const adminGuard: CanActivateFn = () => {
  if (inject(UtilisateurConnecte).isAdmin) {
    return true;
  }
  inject(ToasterService).showError('Accès réservé aux administrateurs.');
  return inject(Router).createUrlTree(['/']);
};
