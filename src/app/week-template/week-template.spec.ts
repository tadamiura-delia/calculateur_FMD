import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  FakeConfigurationStore,
  provideFakeConfiguration,
} from '../shared/testing/provide-fake-configuration';
import { ToasterService } from '../toaster/toaster-service';
import { provideFakeReferentiels } from '../shared/testing/provide-fake-referentiels';
import { WeekTemplate } from './week-template';
import { ConfigurationStore } from '../shared/configuration-store';

describe('WeekTemplate', () => {
  let fixture: ComponentFixture<WeekTemplate>;
  let host: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WeekTemplate],
      providers: [provideFakeReferentiels(), provideFakeConfiguration()],
    }).compileComponents();
    fixture = TestBed.createComponent(WeekTemplate);
    host = fixture.nativeElement as HTMLElement;
    await fixture.whenStable();
  });

  const store = () => TestBed.inject(ConfigurationStore);
  const semaineForm = () => (fixture.componentInstance as unknown as { semaineForm: any }).semaineForm;
  const lignes = () => Array.from(host.querySelectorAll('tbody tr'));
  const selecteurs = (tr: Element) => Array.from(tr.querySelectorAll('select')) as HTMLSelectElement[];
  const apply = () =>
    (fixture.componentInstance as unknown as { apply: () => Promise<void> }).apply();
  const toasts = () => TestBed.inject(ToasterService).toasts().map((t) => [t.type, t.message]);

  /** Donne un lieu à chaque jour ouvré (lignes 0 à 4, du lundi au vendredi). */
  function fillJoursOuvres(lieu = 'teletravail'): void {
    for (const i of [0, 1, 2, 3, 4]) {
      semaineForm()[i].lieu().value.set(lieu);
    }
  }

  it('should create', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should list the seven days, Monday first', () => {
    expect(lignes().map((r) => r.querySelector('td')!.textContent!.trim())).toEqual([
      'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche',
    ]);
  });

  it('should disable the whole row on Saturday and Sunday', () => {
    for (const i of [0, 1, 2, 3, 4]) {
      expect(selecteurs(lignes()[i]).map((s) => s.disabled)).toEqual([false, false]);
    }
    for (const i of [5, 6]) {
      expect(selecteurs(lignes()[i]).map((s) => s.disabled)).toEqual([true, true]);
    }
  });

  it('should offer a button that stores the week, indexed by weekday', async () => {
    fillJoursOuvres();
    semaineForm()[0].lieu().value.set('agence-rennes'); // lundi
    semaineForm()[0].transport().value.set('velo');
    semaineForm()[4].lieu().value.set('teletravail'); // vendredi

    const bouton = Array.from(host.querySelectorAll('button')).find((b) =>
      b.textContent!.includes('Appliquer la semaine type'),
    )!;
    expect(bouton).toBeTruthy();
    bouton.click();
    await fixture.whenStable();

    // `Date.getDay()` : lundi vaut 1, vendredi 5.
    expect(store().jourType(1)).toEqual({ lieu: 'agence-rennes', transport: 'velo' });
    expect(store().jourType(5)).toEqual({ lieu: 'teletravail', transport: '' });
  });

  it('should store weekends as congés/férié without transport', async () => {
    fillJoursOuvres();
    await apply();
    expect(store().jourType(6)).toEqual({ lieu: 'conges-ferie', transport: '' });
    expect(store().jourType(0)).toEqual({ lieu: 'conges-ferie', transport: '' });
  });

  it('should replace a previously stored week', async () => {
    fillJoursOuvres();
    semaineForm()[0].lieu().value.set('agence-rennes');
    await apply();
    expect(store().jourType(1)!.lieu).toBe('agence-rennes');

    semaineForm()[0].lieu().value.set('agence-nantes');
    await apply();
    expect(store().jourType(1)!.lieu).toBe('agence-nantes');
  });

  it('should not leak later edits into the stored week', async () => {
    fillJoursOuvres();
    semaineForm()[0].lieu().value.set('agence-rennes');
    await apply();
    semaineForm()[0].lieu().value.set('mission-1');
    expect(store().jourType(1)!.lieu).toBe('agence-rennes');
  });

  it('should start empty when nothing was ever stored', () => {
    expect(semaineForm()[0].lieu().value()).toBe('');
    expect(store().semaineType()).toBeUndefined();
  });

  it('should reopen on the stored week', async () => {
    store().saveSemaineType([
      { lieu: 'conges-ferie', transport: '' }, // dimanche
      { lieu: 'teletravail', transport: '' }, // lundi
      { lieu: 'agence-nantes', transport: 'covoiturage' }, // mardi
      { lieu: '', transport: '' },
      { lieu: '', transport: '' },
      { lieu: '', transport: '' },
      { lieu: 'conges-ferie', transport: '' }, // samedi
    ]);
    const rouvert = TestBed.createComponent(WeekTemplate);
    await rouvert.whenStable();
    const form = (rouvert.componentInstance as unknown as { semaineForm: any }).semaineForm;
    expect(form[0].lieu().value()).toBe('teletravail');
    expect(form[1].lieu().value()).toBe('agence-nantes');
    expect(form[1].transport().value()).toBe('covoiturage');
  });

  it('should offer the "Autre" transport option, selected by default', () => {
    const transport = selecteurs(lignes()[0])[1];
    const autre = Array.from(transport.options).find((o) => o.textContent!.trim() === 'Autre');
    expect(autre).toBeDefined();
    expect(transport.selectedOptions[0]).toBe(autre);
    // « Autre » tient lieu de « Sélectionnez une option » : pas d'option en plus.
    expect(transport.options.length).toBe(3);
    expect(semaineForm()[0].transport().value()).toBe('');
  });

  it('should require a place on every weekday before saving', async () => {
    semaineForm()[0].lieu().value.set('agence-rennes'); // seul le lundi est rempli
    await apply();
    await fixture.whenStable();

    expect(store().semaineType()).toBeUndefined();
    const erreurs = Array.from(host.querySelectorAll('[appFieldError]')).filter((m) =>
      m.textContent!.includes('Sélectionnez un lieu de travail.'),
    );
    expect(erreurs.length).toBe(4); // mardi à vendredi
    expect(toasts()).toEqual([]);
  });

  it('should confirm a saved week in the toaster', async () => {
    fillJoursOuvres();
    await apply();
    expect(toasts()).toEqual([['success', 'Semaine type enregistrée.']]);
  });

  it('should show the API error detail in the toaster when saving fails', async () => {
    (store() as unknown as FakeConfigurationStore).failSavesWith('Lieu de travail inconnu : mission-1', 404);
    fillJoursOuvres('mission-1');
    await apply();

    expect(store().semaineType()).toBeUndefined();
    expect(toasts()).toEqual([
      ['error', 'Semaine type non enregistrée : Lieu de travail inconnu : mission-1'],
    ]);
  });
});
