import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ReferentielAdmin } from './referentiel-admin';
import { ReferentielStore } from './referentiel-store';
import { FakeReferentielStore, provideFakeReferentiels } from './testing/provide-fake-referentiels';

describe('ReferentielAdmin', () => {
  let admin: ReferentielAdmin;
  let http: HttpTestingController;
  let store: FakeReferentielStore;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), provideFakeReferentiels()],
    });
    admin = TestBed.inject(ReferentielAdmin);
    http = TestBed.inject(HttpTestingController);
    store = TestBed.inject(ReferentielStore) as unknown as FakeReferentielStore;
  });

  afterEach(() => {
    http.verify();
  });

  it('should create an element, then reload the referentials', async () => {
    const done = admin.create('lieux', { code: 'agence-paris', libelle: 'Delia Paris', ordre: 7 });

    const req = http.expectOne('/api/admin/lieux');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ code: 'agence-paris', libelle: 'Delia Paris', ordre: 7 });
    expect(store.reloadCalls).toBe(0);

    req.flush({ code: 'agence-paris', libelle: 'Delia Paris', ordre: 7, systeme: false });
    await done;
    expect(store.reloadCalls).toBe(1);
  });

  it('should update the label and order of an element, never its code', async () => {
    const done = admin.update('transports', 'velo', { libelle: 'Vélo électrique', ordre: 3 });

    const req = http.expectOne('/api/admin/transports/velo');
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual({ libelle: 'Vélo électrique', ordre: 3 });
    req.flush({ code: 'velo', libelle: 'Vélo électrique', ordre: 3 });
    await done;
    expect(store.reloadCalls).toBe(1);
  });

  it('should delete an element, then reload the referentials', async () => {
    const done = admin.delete('lieux', 'mission-2');

    const req = http.expectOne('/api/admin/lieux/mission-2');
    expect(req.request.method).toBe('DELETE');
    req.flush(null, { status: 204, statusText: 'No Content' });
    await done;
    expect(store.reloadCalls).toBe(1);
  });

  it('should reject with the HTTP error and not reload when the API refuses', async () => {
    const done = admin.delete('lieux', 'agence-rennes');
    http
      .expectOne('/api/admin/lieux/agence-rennes')
      .flush(
        { title: 'Conflict', status: 409, detail: 'Le lieu est encore utilisé' },
        { status: 409, statusText: 'Conflict' },
      );

    await expect(done).rejects.toMatchObject({ status: 409 });
    expect(store.reloadCalls).toBe(0);
  });
});
