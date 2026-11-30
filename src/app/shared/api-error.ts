import { HttpErrorResponse } from '@angular/common/http';

/**
 * Message lisible d'une erreur d'appel à l'API.
 *
 * L'API répond au format `ProblemDetail` (`{ title, status, detail, instance }`) :
 * on affiche son `detail`. Sans réponse exploitable (API arrêtée, réseau),
 * on se rabat sur un message générique.
 */
export function extractErrorDetail(error: unknown): string {
  if (error instanceof HttpErrorResponse) {
    const detail: unknown = error.error?.detail;
    if (typeof detail === 'string' && detail.trim() !== '') {
      return detail;
    }
  }
  return 'le serveur ne répond pas.';
}
