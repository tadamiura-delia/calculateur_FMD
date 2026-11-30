import { Provider, signal } from '@angular/core';
import type { DsfrSelectOption } from '@edugouvfr/ngx-dsfr';
import {
  LieuTravailDto,
  MoyenTransportDto,
  ReferentielStore,
  TRANSPORT_AUTRE,
} from '../referentiel-store';
import { LIEU_CONGES_FERIE } from '../travail-options';

/** Lieux de travail des tests, dans l'ordre renvoyé par l'API. */
export const FAKE_LIEU_OPTIONS: DsfrSelectOption[] = [
  { label: 'Télétravail', value: 'teletravail' },
  { label: 'Congés / Férié', value: LIEU_CONGES_FERIE },
  { label: 'Delia Rennes (61, Rue Jean Guéhenno)', value: 'agence-rennes' },
  { label: 'Delia Nantes (11 Imp Juton)', value: 'agence-nantes' },
  { label: 'Mission 1', value: 'mission-1' },
  { label: 'Mission 2', value: 'mission-2' },
];

/** Moyens de transport des tests, option « Autre » comprise. */
export const FAKE_TRANSPORT_OPTIONS: DsfrSelectOption[] = [
  TRANSPORT_AUTRE,
  { label: 'Vélo', value: 'velo' },
  { label: 'Covoiturage', value: 'covoiturage' },
];

/** Lieux des tests, au format de l'API. Seul `conges-ferie` est un lieu système. */
export const FAKE_LIEUX: readonly LieuTravailDto[] = FAKE_LIEU_OPTIONS.map((option, index) => ({
  code: String(option.value),
  libelle: option.label,
  ordre: index + 1,
  systeme: option.value === LIEU_CONGES_FERIE,
}));

/** Moyens de transport des tests, au format de l'API (sans « Autre »). */
export const FAKE_TRANSPORTS: readonly MoyenTransportDto[] = FAKE_TRANSPORT_OPTIONS.filter(
  (option) => option.value !== '',
).map((option, index) => ({ code: String(option.value), libelle: option.label, ordre: index + 1 }));

/** Faux `ReferentielStore` : référentiels déjà chargés, aucun appel HTTP. */
export class FakeReferentielStore {
  readonly lieux = signal(FAKE_LIEUX).asReadonly();
  readonly transports = signal(FAKE_TRANSPORTS).asReadonly();
  readonly lieuOptions = signal(FAKE_LIEU_OPTIONS).asReadonly();
  readonly transportOptions = signal(FAKE_TRANSPORT_OPTIONS).asReadonly();
  reloadCalls = 0;

  reload(): void {
    this.reloadCalls++;
  }
}

export function provideFakeReferentiels(): Provider {
  return { provide: ReferentielStore, useClass: FakeReferentielStore };
}
