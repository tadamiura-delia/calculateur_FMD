import { httpResource } from '@angular/common/http';
import { computed, effect, inject, Service } from '@angular/core';
import type { DsfrSelectOption } from '@edugouvfr/ngx-dsfr';
import { ToasterService } from '../toaster/toaster-service';
import { extractErrorDetail } from './api-error';

/** Lieu de travail tel que renvoyé par `GET /api/referentiels/lieux`. */
export interface LieuTravailDto {
  code: string;
  libelle: string;
  ordre: number;
  /** Lieu indispensable au fonctionnement (ex. `conges-ferie`), non supprimable. */
  systeme: boolean;
}

/** Moyen de transport tel que renvoyé par `GET /api/referentiels/transports`. */
export interface MoyenTransportDto {
  code: string;
  libelle: string;
  ordre: number;
}

/**
 * Option « Autre » des transports : tout moyen hors référentiel, ou aucun.
 * Sa valeur vide est envoyée à l'API comme `null`, et le trajet ne donne
 * droit à aucune indemnité kilométrique.
 */
export const TRANSPORT_AUTRE: DsfrSelectOption = { label: 'Autre', value: '' };

/**
 * Référentiels de l'application (lieux de travail, moyens de transport),
 * chargés depuis l'API et partagés par la configuration et le calendrier.
 *
 * L'API les renvoie déjà triés par `ordre`. Tant qu'ils ne sont pas chargés,
 * ou si le chargement échoue, les listes sont vides ; un échec est signalé
 * par le toaster.
 */
@Service()
export class ReferentielStore {
  private readonly toaster = inject(ToasterService);

  private readonly lieux = httpResource<readonly LieuTravailDto[]>(
    () => '/api/referentiels/lieux',
  );
  private readonly transports = httpResource<readonly MoyenTransportDto[]>(
    () => '/api/referentiels/transports',
  );

  /** Lieux de travail, au format des listes déroulantes. */
  readonly lieuOptions = computed<DsfrSelectOption[]>(() =>
    (this.lieux.hasValue() ? this.lieux.value() : []).map((lieu) => ({
      label: lieu.libelle,
      value: lieu.code,
    })),
  );

  /**
   * Option « Autre » suivie des moyens de transport du référentiel.
   * « Autre » vient en premier : `dsfr-form-select` prend une première option de
   * valeur vide comme option par défaut, à la place de son « Sélectionner une option ».
   */
  readonly transportOptions = computed<DsfrSelectOption[]>(() => [
    TRANSPORT_AUTRE,
    ...(this.transports.hasValue() ? this.transports.value() : []).map((transport) => ({
      label: transport.libelle,
      value: transport.code,
    })),
  ]);

  constructor() {
    this.reportError(() => this.lieux.error(), 'les lieux de travail');
    this.reportError(() => this.transports.error(), 'les moyens de transport');
  }

  private reportError(error: () => unknown, referentiel: string): void {
    effect(() => {
      const cause = error();
      if (cause) {
        this.toaster.showError(
          `Impossible de charger ${referentiel} : ${extractErrorDetail(cause)}`,
        );
      }
    });
  }
}
