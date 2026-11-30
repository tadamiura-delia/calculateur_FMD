import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ApplicationRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ToasterService } from '../toaster/toaster-service';
import { LieuTravailDto, MoyenTransportDto, ReferentielStore } from './referentiel-store';

const LIEUX: LieuTravailDto[] = [
  { code: 'teletravail', libelle: 'Télétravail', ordre: 1, systeme: false },
  { code: 'conges-ferie', libelle: 'Congés / Férié', ordre: 2, systeme: true },
  { code: 'agence-paris', libelle: 'Delia Paris', ordre: 3, systeme: false },
];

const TRANSPORTS: MoyenTransportDto[] = [
  { code: 'velo', libelle: 'Vélo', ordre: 1 },
  { code: 'covoiturage', libelle: 'Covoiturage', ordre: 2 },
];

describe('ReferentielStore', () => {
  let store: ReferentielStore;
  let http: HttpTestingController;
  let toaster: ToasterService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    store = TestBed.inject(ReferentielStore);
    http = TestBed.inject(HttpTestingController);
    toaster = TestBed.inject(ToasterService);
    TestBed.tick();
  });

  afterEach(() => {
    http.verify();
  });

  /** Laisse les ressources HTTP traiter les réponses, puis les effets s'exécuter. */
  function settle(): Promise<void> {
    return TestBed.inject(ApplicationRef).whenStable();
  }

  function respond(lieux: LieuTravailDto[], transports: MoyenTransportDto[]): Promise<void> {
    http.expectOne('/api/referentiels/lieux').flush(lieux);
    http.expectOne('/api/referentiels/transports').flush(transports);
    return settle();
  }

  it('should expose empty lists while loading', () => {
    expect(store.lieuOptions()).toEqual([]);
    expect(store.transportOptions()).toEqual([{ label: 'Autre', value: '' }]);
    http.expectOne('/api/referentiels/lieux');
    http.expectOne('/api/referentiels/transports');
  });

  it('should convert the places of the API into select options, in API order', async () => {
    await respond(LIEUX, TRANSPORTS);
    expect(store.lieuOptions()).toEqual([
      { label: 'Télétravail', value: 'teletravail' },
      { label: 'Congés / Férié', value: 'conges-ferie' },
      { label: 'Delia Paris', value: 'agence-paris' },
    ]);
  });

  it('should put the "Autre" option, with an empty value, before the transports of the API', async () => {
    await respond(LIEUX, TRANSPORTS);
    expect(store.transportOptions()).toEqual([
      { label: 'Autre', value: '' },
      { label: 'Vélo', value: 'velo' },
      { label: 'Covoiturage', value: 'covoiturage' },
    ]);
  });

  it('should expose the raw referentials of the API', async () => {
    await respond(LIEUX, TRANSPORTS);
    expect(store.lieux()).toEqual(LIEUX);
    expect(store.transports()).toEqual(TRANSPORTS);
  });

  it('should fetch the referentials again on reload, keeping the current lists meanwhile', async () => {
    await respond(LIEUX, TRANSPORTS);
    store.reload();
    TestBed.tick();
    expect(store.lieux()).toEqual(LIEUX);

    const ajout = { code: 'mission-3', libelle: 'Mission 3', ordre: 4, systeme: false };
    await respond([...LIEUX, ajout], TRANSPORTS);
    expect(store.lieuOptions().map((o) => o.value)).toContain('mission-3');
  });

  it('should show the API error detail in the toaster when loading fails', async () => {
    http
      .expectOne('/api/referentiels/lieux')
      .flush(
        { title: 'Internal Server Error', status: 500, detail: 'Base indisponible' },
        { status: 500, statusText: 'Internal Server Error' },
      );
    http.expectOne('/api/referentiels/transports').flush(TRANSPORTS);
    await settle();

    expect(store.lieuOptions()).toEqual([]);
    expect(toaster.toasts().map((t) => [t.type, t.message])).toEqual([
      ['error', 'Impossible de charger les lieux de travail : Base indisponible'],
    ]);
  });

  it('should show a generic message when the API does not answer', async () => {
    http.expectOne('/api/referentiels/lieux').flush(LIEUX);
    http
      .expectOne('/api/referentiels/transports')
      .error(new ProgressEvent('error'), { status: 0, statusText: 'Unknown Error' });
    await settle();

    expect(toaster.toasts().map((t) => t.message)).toEqual([
      'Impossible de charger les moyens de transport : le serveur ne répond pas.',
    ]);
  });
});
