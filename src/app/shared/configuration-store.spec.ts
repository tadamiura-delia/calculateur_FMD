import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ApplicationRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ToasterService } from '../toaster/toaster-service';
import { ConfigurationStore } from './configuration-store';
import { FAKE_LIEU_OPTIONS, provideFakeReferentiels } from './testing/provide-fake-referentiels';

const DISTANCES = [
  { lieuCode: 'teletravail', libelle: 'Télétravail', distanceKm: 0 },
  { lieuCode: 'agence-rennes', libelle: 'Delia Rennes', distanceKm: 12.5 },
];

/** Semaine renvoyée volontairement dans le désordre : seul `jour` fait foi. */
const SEMAINE_API = [
  { jour: 6, lieuCode: 'conges-ferie', transportCode: null },
  { jour: 1, lieuCode: 'agence-rennes', transportCode: 'velo' },
  { jour: 0, lieuCode: 'conges-ferie', transportCode: null },
  { jour: 2, lieuCode: 'teletravail', transportCode: null },
  { jour: 3, lieuCode: 'teletravail', transportCode: null },
  { jour: 4, lieuCode: 'agence-nantes', transportCode: 'covoiturage' },
  { jour: 5, lieuCode: 'teletravail', transportCode: null },
];

describe('ConfigurationStore', () => {
  let store: ConfigurationStore;
  let http: HttpTestingController;
  let toaster: ToasterService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), provideFakeReferentiels()],
    });
    store = TestBed.inject(ConfigurationStore);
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

  function respondNoSemaine(): void {
    http
      .expectOne('/api/me/semaine-type')
      .flush(
        { title: 'Not Found', status: 404, detail: 'Aucune semaine type enregistrée' },
        { status: 404, statusText: 'Not Found' },
      );
  }

  async function load(distances: unknown[] = DISTANCES, semaine?: unknown[]): Promise<void> {
    http.expectOne('/api/me/distances').flush(distances);
    if (semaine) {
      http.expectOne('/api/me/semaine-type').flush(semaine);
    } else {
      respondNoSemaine();
    }
    await settle();
  }

  describe('distances', () => {
    it('should load the distances of the connected user', async () => {
      await load();
      expect(store.distance('agence-rennes')).toBe(12.5);
      expect(store.allerRetour('agence-rennes')).toBe(25);
    });

    it('should default an unconfigured place to 0', async () => {
      await load();
      expect(store.distance('agence-nantes')).toBe(0);
      expect(store.distance('lieu-inconnu')).toBe(0);
    });

    it('should list every place of the referential, configured or not', async () => {
      await load();
      const lieux = store.lieux();
      expect(lieux.map((l) => l.value)).toEqual(FAKE_LIEU_OPTIONS.map((o) => o.value));
      expect(lieux.find((l) => l.value === 'agence-rennes')).toEqual({
        value: 'agence-rennes',
        label: 'Delia Rennes (61, Rue Jean Guéhenno)',
        distance: 12.5,
        allerRetour: 25,
      });
    });

    it('should send a distance to the API and keep the value confirmed by the server', async () => {
      await load();
      const saved = store.save('agence-nantes', 40);

      const req = http.expectOne('/api/me/distances/agence-nantes');
      expect(req.request.method).toBe('PUT');
      expect(req.request.body).toEqual({ distanceKm: 40 });
      expect(store.distance('agence-nantes')).toBe(0); // pas avant la réponse

      req.flush({ lieuCode: 'agence-nantes', libelle: 'Delia Nantes', distanceKm: 40 });
      await saved;
      expect(store.distance('agence-nantes')).toBe(40);
      expect(store.distance('agence-rennes')).toBe(12.5);
    });

    it('should reject and keep the previous value when the API refuses', async () => {
      await load();
      const saved = store.save('agence-rennes', 30);
      http
        .expectOne('/api/me/distances/agence-rennes')
        .flush(
          { title: 'Bad Request', status: 400, detail: 'distanceKm : doit être positif' },
          { status: 400, statusText: 'Bad Request' },
        );

      await expect(saved).rejects.toMatchObject({ status: 400 });
      expect(store.distance('agence-rennes')).toBe(12.5);
    });

    it('should show an error in the toaster when loading fails', async () => {
      http
        .expectOne('/api/me/distances')
        .flush(null, { status: 500, statusText: 'Internal Server Error' });
      respondNoSemaine();
      await settle();

      expect(store.distance('agence-rennes')).toBe(0);
      expect(toaster.toasts().map((t) => t.message)).toEqual([
        'Impossible de charger vos distances : le serveur ne répond pas.',
      ]);
    });
  });

  describe('semaine type', () => {
    it('should be undefined, without error, when never saved (404)', async () => {
      await load();
      expect(store.semaineType()).toBeUndefined();
      expect(store.jourType(1)).toBeUndefined();
      expect(toaster.toasts()).toEqual([]);
    });

    it('should store each day at its index, whatever the order of the response', async () => {
      await load(DISTANCES, SEMAINE_API);
      expect(store.jourType(0)).toEqual({ lieu: 'conges-ferie', transport: '' });
      expect(store.jourType(1)).toEqual({ lieu: 'agence-rennes', transport: 'velo' });
      expect(store.jourType(4)).toEqual({ lieu: 'agence-nantes', transport: 'covoiturage' });
      expect(store.jourType(6)).toEqual({ lieu: 'conges-ferie', transport: '' });
    });

    it('should send the week with explicit days and null for no transport', async () => {
      await load();
      const semaine = [
        { lieu: 'conges-ferie', transport: '' },
        { lieu: 'agence-rennes', transport: 'velo' },
        { lieu: 'teletravail', transport: '' },
        { lieu: 'teletravail', transport: '' },
        { lieu: 'agence-nantes', transport: 'covoiturage' },
        { lieu: 'teletravail', transport: '' },
        { lieu: 'conges-ferie', transport: '' },
      ];
      const saved = store.saveSemaineType(semaine);

      const req = http.expectOne('/api/me/semaine-type');
      expect(req.request.method).toBe('PUT');
      expect(req.request.body.jours[0]).toEqual({ jour: 0, lieuCode: 'conges-ferie', transportCode: null });
      expect(req.request.body.jours[1]).toEqual({ jour: 1, lieuCode: 'agence-rennes', transportCode: 'velo' });
      expect(req.request.body.jours.length).toBe(7);

      req.flush(SEMAINE_API);
      await saved;
      expect(store.jourType(1)).toEqual({ lieu: 'agence-rennes', transport: 'velo' });
    });

    it('should keep the week returned by the server, which enforces the weekend', async () => {
      await load();
      const saved = store.saveSemaineType(
        Array.from({ length: 7 }, () => ({ lieu: 'agence-rennes', transport: 'velo' })),
      );
      http.expectOne('/api/me/semaine-type').flush(SEMAINE_API);
      await saved;

      expect(store.jourType(6)).toEqual({ lieu: 'conges-ferie', transport: '' });
    });

    it('should show an error in the toaster when loading fails for another reason', async () => {
      http.expectOne('/api/me/distances').flush(DISTANCES);
      http
        .expectOne('/api/me/semaine-type')
        .flush(
          { title: 'Internal Server Error', status: 500, detail: 'Base indisponible' },
          { status: 500, statusText: 'Internal Server Error' },
        );
      await settle();

      expect(store.semaineType()).toBeUndefined();
      expect(toaster.toasts().map((t) => t.message)).toEqual([
        'Impossible de charger votre semaine type : Base indisponible',
      ]);
    });
  });
});
