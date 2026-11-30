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

  private readonly lieuxResource = httpResource<readonly LieuTravailDto[]>(
    () => '/api/referentiels/lieux',
  );
  private readonly transportsResource = httpResource<readonly MoyenTransportDto[]>(
    () => '/api/referentiels/transports',
  );

  /** Lieux de travail tels que renvoyés par l'API, triés par `ordre`. */
  readonly lieux = computed<readonly LieuTravailDto[]>(() =>
    this.lieuxResource.hasValue() ? this.lieuxResource.value() : [],
  );

  /** Moyens de transport tels que renvoyés par l'API, triés par `ordre`. */
  readonly transports = computed<readonly MoyenTransportDto[]>(() =>
    this.transportsResource.hasValue() ? this.transportsResource.value() : [],
  );

  /** Lieux de travail, au format des listes déroulantes. */
  readonly lieuOptions = computed<DsfrSelectOption[]>(() =>
    this.lieux().map((lieu) => ({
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
    ...this.transports().map((transport) => ({
      label: transport.libelle,
      value: transport.code,
    })),
  ]);

  constructor() {
    this.reportError(() => this.lieuxResource.error(), 'les lieux de travail');
    this.reportError(() => this.transportsResource.error(), 'les moyens de transport');
  }

  /**
   * Recharge les référentiels depuis l'API, après une modification par
   * l'administration. Les listes gardent leurs valeurs pendant le rechargement.
   */
  reload(): void {
    this.lieuxResource.reload();
    this.transportsResource.reload();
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
