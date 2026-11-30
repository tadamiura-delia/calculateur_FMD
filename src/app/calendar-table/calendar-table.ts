import { Component, computed, inject, input, linkedSignal } from '@angular/core';
import { applyEach, disabled, form, FormField } from '@angular/forms/signals';
import { DsfrTableComponent, type DsfrColumn } from '@edugouvfr/ngx-dsfr';
import { SelectField } from '../select-field/select-field';
import { ConfigurationStore, type SemaineType } from '../shared/configuration-store';
import { ReferentielStore } from '../shared/referentiel-store';
import { LIEU_CONGES_FERIE } from '../shared/travail-options';
import {
  datesDeLaPeriode,
  enDateFrancaise,
  isWeekend,
  indexDuJour,
  nomDuJour,
  type Periode,
} from '../shared/dates';

/** Une journée de la période, éditable dans le tableau. */
export interface Journee {
  /** Date ISO « AAAA-MM-JJ ». Clé de la ligne, jamais modifiée par l'utilisateur. */
  date: string;
  lieu: string;
  transport: string;
}

/** Prime versée par kilomètre parcouru, en euros. */
const PRIME_PAR_KM = 0.2;

/**
 * Construit la ligne initiale d'une date, avant toute saisie : le week-end est
 * imposé (« Congés / Férié », sans transport) ; les autres jours reprennent le
 * lieu et le transport de la semaine type si elle a été enregistrée, et restent
 * vides sinon.
 */
function journeePreremplie(date: string, semaine: SemaineType | undefined): Journee {
  if (isWeekend(date)) {
    return { date, lieu: LIEU_CONGES_FERIE, transport: '' };
  }
  const habitude = semaine?.[indexDuJour(date)];
  return { date, lieu: habitude?.lieu ?? '', transport: habitude?.transport ?? '' };
}

/** Calendrier éditable de la période, et son récapitulatif kilomètres / prime. */
@Component({
  selector: 'app-calendar-table',
  imports: [SelectField, DsfrTableComponent, FormField],
  templateUrl: './calendar-table.html',
})
export class CalendarTable {
  /** Période à détailler. `undefined` tant qu'aucune n'est validée. */
  readonly periode = input<Periode | undefined>(undefined);

  private readonly store = inject(ConfigurationStore);

  private readonly referentiels = inject(ReferentielStore);
  protected readonly lieuTravailOptions = this.referentiels.lieuOptions;
  protected readonly transportOptions = this.referentiels.transportOptions;

  protected readonly colonnes: DsfrColumn[] = [
    { field: 'jour', label: 'Jour' },
    { field: 'date', label: 'Date' },
    { field: 'lieu', label: 'Lieu' },
    { field: 'transport', label: 'Moyen de transport' },
    { field: 'distance', label: 'Distance aller-retour (km)' },
  ];

  /**
   * Une entrée par jour de la période.
   *
   * `linkedSignal` plutôt que `computed` : les lignes dérivent de la période,
   * mais le formulaire doit pouvoir y écrire les saisies. Changer de période
   * repart donc d'un tableau neuf.
   */
  private readonly journees = linkedSignal<Journee[]>(() => {
    const periode = this.periode();
    if (!periode) {
      return [];
    }
    const semaine = this.store.semaineType();
    return datesDeLaPeriode(periode.from, periode.to).map((date) => journeePreremplie(date, semaine));
  });

  protected readonly journeesForm = form(this.journees, (path) => {
    applyEach(path, (journee) => {
      // Samedi et dimanche : lieu figé sur « Congés / Férié », transport vide.
      disabled(journee.lieu, { when: ({ valueOf }) => isWeekend(valueOf(journee.date)) });
      disabled(journee.transport, { when: ({ valueOf }) => isWeekend(valueOf(journee.date)) });
    });
  });

  /**
   * Colonnes non éditables du tableau. La distance suit le lieu et le moyen de
   * transport choisis : elle est recalculée à chaque changement, jamais saisie.
   */
  protected readonly lignes = computed(() =>
    this.journees().map((journee, index) => ({
      index,
      jour: nomDuJour(journee.date),
      date: enDateFrancaise(journee.date),
      distance: this.distanceIndemnisee(journee),
    })),
  );

  /**
   * Aller-retour qui ouvre droit à la prime. Ne comptent jamais : le week-end,
   * même si « Congés / Férié » a reçu une distance en configuration, et un trajet
   * sans moyen de transport indemnisé (« Autre »).
   */
  private distanceIndemnisee(journee: Journee): number {
    if (isWeekend(journee.date) || !journee.transport) {
      return 0;
    }
    return this.store.allerRetour(journee.lieu);
  }

  /** Total des aller-retours de la période, en km. */
  protected readonly totalKm = computed(() =>
    this.lignes().reduce((total, ligne) => total + ligne.distance, 0),
  );

  /** Prime correspondante, en euros et à deux décimales. */
  protected readonly primeEuros = computed(() => (this.totalKm() * PRIME_PAR_KM).toFixed(2));
}
