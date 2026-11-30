import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { firstValueFrom, Observable } from 'rxjs';
import { ReferentielStore } from './referentiel-store';

/** Référentiel administrable, tel qu'il apparaît dans les routes `/api/admin/...`. */
export type TypeReferentiel = 'lieux' | 'transports';

/** Champs modifiables d'un élément de référentiel. Le code, lui, ne change jamais. */
export interface ReferentielModification {
  libelle: string;
  ordre: number;
}

/** Nouvel élément de référentiel. */
export interface ReferentielCreation extends ReferentielModification {
  code: string;
}

/**
 * Gestion des référentiels par l'administrateur : création, modification et
 * suppression des lieux de travail et des moyens de transport.
 *
 * Après chaque modification, les référentiels sont rechargés : les listes
 * déroulantes de toute l'application se mettent à jour.
 * Les promesses sont rejetées avec l'erreur HTTP si l'API refuse.
 */
@Service()
export class ReferentielAdmin {
  private readonly http = inject(HttpClient);
  private readonly referentiels = inject(ReferentielStore);

  create(type: TypeReferentiel, element: ReferentielCreation): Promise<void> {
    return this.send(this.http.post(`/api/admin/${type}`, element));
  }

  update(type: TypeReferentiel, code: string, element: ReferentielModification): Promise<void> {
    return this.send(this.http.put(this.url(type, code), element));
  }

  delete(type: TypeReferentiel, code: string): Promise<void> {
    return this.send(this.http.delete(this.url(type, code)));
  }

  private url(type: TypeReferentiel, code: string): string {
    return `/api/admin/${type}/${encodeURIComponent(code)}`;
  }

  private async send(request: Observable<unknown>): Promise<void> {
    await firstValueFrom(request);
    this.referentiels.reload();
  }
}
