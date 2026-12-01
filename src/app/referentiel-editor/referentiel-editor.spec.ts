import { HttpErrorResponse } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReferentielAdmin, type TypeReferentiel } from '../shared/referentiel-admin';
import { provideFakeReferentiels } from '../shared/testing/provide-fake-referentiels';
import { ToasterService } from '../toaster/toaster-service';
import { ReferentielEditor } from './referentiel-editor';

describe('ReferentielEditor', () => {
  let fixture: ComponentFixture<ReferentielEditor>;
  let host: HTMLElement;
  let admin: {
    create: ReturnType<typeof vi.fn>;
    update: ReturnType<typeof vi.fn>;
    delete: ReturnType<typeof vi.fn>;
  };

  async function createEditor(type: TypeReferentiel = 'lieux') {
    admin = {
      create: vi.fn().mockResolvedValue(undefined),
      update: vi.fn().mockResolvedValue(undefined),
      delete: vi.fn().mockResolvedValue(undefined),
    };
    await TestBed.configureTestingModule({
      imports: [ReferentielEditor],
      providers: [provideFakeReferentiels(), { provide: ReferentielAdmin, useValue: admin }],
    }).compileComponents();
    fixture = TestBed.createComponent(ReferentielEditor);
    fixture.componentRef.setInput('type', type);
    host = fixture.nativeElement as HTMLElement;
    await fixture.whenStable();
  }

  const component = () => fixture.componentInstance as unknown as Record<string, any>;
  const form = () => component()['elementForm'];
  const toasts = () => TestBed.inject(ToasterService).toasts().map((t) => [t.type, t.message]);
  /** La fenêtre du CDK est rendue dans un overlay, hors de l'hôte du composant. */
  const fenetre = () => document.querySelector<HTMLElement>('[role="alertdialog"]');
  const boutonDeLaFenetre = (texte: string) =>
    Array.from(fenetre()!.querySelectorAll('button')).find((b) => b.textContent!.trim() === texte)!;
  const lignes = () =>
    Array.from(host.querySelectorAll('tbody tr')).map((tr) =>
      Array.from(tr.querySelectorAll('td')).map((td) => td.textContent!.trim()),
    );
  const conflit = (detail: string) =>
    new HttpErrorResponse({ status: 409, error: { title: 'Conflict', status: 409, detail } });

  async function fill(code: string, libelle: string, ordre: string) {
    form().code().value.set(code);
    form().libelle().value.set(libelle);
    form().ordre().value.set(ordre);
    await fixture.whenStable();
  }

  async function submit() {
    await component()['onSubmit']();
    await fixture.whenStable();
  }

  it('should list the places with their code, label and order', async () => {
    await createEditor('lieux');
    expect(host.querySelector('h2')?.textContent).toContain('Lieux de travail');
    expect(lignes().length).toBe(6);
    expect(lignes()[0].slice(0, 3)).toEqual(['teletravail', 'Télétravail', '1']);
  });

  it('should list the transports, without the "Autre" option', async () => {
    await createEditor('transports');
    expect(host.querySelector('h2')?.textContent).toContain('Moyens de transport');
    expect(lignes().map((l) => l[0])).toEqual(['velo', 'covoiturage']);
  });

  it('should flag a system place and offer no delete button for it', async () => {
    await createEditor('lieux');
    const conges = Array.from(host.querySelectorAll('tbody tr')).find((tr) =>
      tr.textContent!.includes('conges-ferie'),
    )!;
    expect(conges.textContent).toContain('Système');
    expect(conges.textContent).toContain('Lieu système : suppression impossible.');
    expect(conges.querySelector('button[aria-label^="Supprimer"]')).toBeNull();
  });

  it('should create an element and confirm it in the toaster', async () => {
    await createEditor('lieux');
    await fill('agence-paris', ' Delia Paris ', '7');
    await submit();

    expect(admin.create).toHaveBeenCalledWith('lieux', {
      code: 'agence-paris',
      libelle: 'Delia Paris',
      ordre: 7,
    });
    expect(toasts()).toEqual([['success', 'Lieu de travail ajouté.']]);
    expect(form().code().value()).toBe('');
  });

  it('should not send an invalid element', async () => {
    await createEditor('lieux');
    await fill('Agence Paris', '', '-1');
    await submit();

    expect(admin.create).not.toHaveBeenCalled();
    const texte = host.textContent!;
    expect(texte).toContain('Utilisez des minuscules, des chiffres et des tirets');
    expect(texte).toContain('Indiquez un libellé.');
    expect(texte).toContain('Indiquez un nombre entier, 0 ou plus.');
  });

  it('should edit an element: prefilled form, read-only code, update call', async () => {
    await createEditor('transports');
    const modifier = host.querySelector<HTMLElement>('[aria-label="Modifier Vélo"]')!;
    modifier.click();
    await fixture.whenStable();

    expect(form().code().value()).toBe('velo');
    expect(form().code().disabled()).toBe(true);
    expect(host.querySelector('legend')?.textContent).toContain('Modifier « velo »');

    form().libelle().value.set('Vélo électrique');
    await submit();

    expect(admin.update).toHaveBeenCalledWith('transports', 'velo', {
      libelle: 'Vélo électrique',
      ordre: 1,
    });
    expect(toasts()).toEqual([['success', 'Moyen de transport modifié.']]);
    expect(component()['codeEnModification']()).toBeUndefined();
  });

  it('should leave edit mode with the cancel button', async () => {
    await createEditor('transports');
    component()['edit']({ code: 'velo', libelle: 'Vélo', ordre: 1, systeme: false });
    await fixture.whenStable();

    const annuler = Array.from(host.querySelectorAll('button')).find((b) =>
      b.textContent!.includes('Annuler la modification'),
    )!;
    annuler.click();
    await fixture.whenStable();

    expect(component()['codeEnModification']()).toBeUndefined();
    expect(form().code().value()).toBe('');
    expect(form().code().disabled()).toBe(false);
  });

  it('should ask for confirmation before deleting', async () => {
    await createEditor('lieux');
    const supprimer = host.querySelector<HTMLElement>('[aria-label="Supprimer Mission 2"]')!;
    supprimer.click();
    await fixture.whenStable();

    expect(fenetre()?.textContent).toContain('Supprimer « Mission 2 » ?');
    expect(fenetre()?.getAttribute('aria-labelledby')).toBe('lieux-suppression-titre');
    expect(admin.delete).not.toHaveBeenCalled();

    boutonDeLaFenetre('Supprimer').click();
    await fixture.whenStable();
    expect(admin.delete).toHaveBeenCalledWith('lieux', 'mission-2');
    expect(toasts()).toEqual([['success', 'Lieu de travail supprimé.']]);
    expect(fenetre()).toBeNull();
  });

  it('should close the confirmation without deleting on cancel', async () => {
    await createEditor('lieux');
    host.querySelector<HTMLElement>('[aria-label="Supprimer Mission 2"]')!.click();
    await fixture.whenStable();

    boutonDeLaFenetre('Annuler').click();
    await fixture.whenStable();
    expect(fenetre()).toBeNull();
    expect(admin.delete).not.toHaveBeenCalled();
    expect(component()['aSupprimer']()).toBeUndefined();
  });

  it('should forget the pending deletion when the confirmation is closed with Escape', async () => {
    await createEditor('lieux');
    host.querySelector<HTMLElement>('[aria-label="Supprimer Mission 2"]')!.click();
    await fixture.whenStable();
    expect(component()['aSupprimer']()?.code).toBe('mission-2');

    fenetre()!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', keyCode: 27, bubbles: true }));
    await fixture.whenStable();
    expect(fenetre()).toBeNull();
    expect(admin.delete).not.toHaveBeenCalled();
    expect(component()['aSupprimer']()).toBeUndefined();
  });

  it('should keep the label in the title until the confirmation is gone', async () => {
    await createEditor('lieux');
    host.querySelector<HTMLElement>('[aria-label="Supprimer Mission 2"]')!.click();
    await fixture.whenStable();
    const titre = document.getElementById('lieux-suppression-titre')!;

    boutonDeLaFenetre('Annuler').click();
    fixture.detectChanges();
    // Retiré du document, le titre n'a jamais été rendu vide.
    expect(titre.isConnected).toBe(false);
    expect(titre.textContent).toContain('Mission 2');
  });

  it('should show the API refusal when a deletion fails', async () => {
    await createEditor('lieux');
    admin.delete.mockRejectedValue(conflit('Le lieu agence-rennes est encore utilisé'));
    component()['askDelete']({ code: 'agence-rennes', libelle: 'Delia Rennes', ordre: 3, systeme: false });
    await component()['confirmDelete']();

    expect(toasts()).toEqual([
      ['error', 'Lieu de travail non supprimé : Le lieu agence-rennes est encore utilisé'],
    ]);
  });

  it('should show the API refusal when a creation fails', async () => {
    await createEditor('lieux');
    admin.create.mockRejectedValue(conflit('Le code teletravail existe déjà'));
    await fill('teletravail', 'Télétravail bis', '9');
    await submit();

    expect(toasts()).toEqual([
      ['error', 'Lieu de travail non enregistré : Le code teletravail existe déjà'],
    ]);
    expect(form().code().value()).toBe('teletravail'); // la saisie est conservée
  });
});
