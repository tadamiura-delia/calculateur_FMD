import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SelectField } from './select-field';

describe('SelectField', () => {
  let fixture: ComponentFixture<SelectField>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [SelectField] }).compileComponents();
    fixture = TestBed.createComponent(SelectField);
    fixture.componentRef.setInput('value', '');
    fixture.componentRef.setInput('label', 'Lieu');
    fixture.componentRef.setInput('inputId', 'lieu-0');
    fixture.componentRef.setInput('options', [
      { label: 'Télétravail', value: 'teletravail' },
      { label: 'Vélo', value: 'velo' },
    ]);
    await fixture.whenStable();
  });

  const select = () => (fixture.nativeElement as HTMLElement).querySelector('select')!;

  it('should create', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should render its options', () => {
    const labels = Array.from(select().options).map((o) => o.textContent!.trim());
    expect(labels).toContain('Télétravail');
    expect(labels).toContain('Vélo');
  });

  it('should write the value down to the select', async () => {
    fixture.componentRef.setInput('value', 'velo');
    await fixture.whenStable();
    expect(select().value).toContain('velo');
  });

  it('should keep the value when the options arrive after it', async () => {
    // Les référentiels sont chargés depuis l'API : la valeur peut précéder ses options.
    fixture.componentRef.setInput('options', []);
    fixture.componentRef.setInput('value', 'velo');
    await fixture.whenStable();

    fixture.componentRef.setInput('options', [
      { label: 'Télétravail', value: 'teletravail' },
      { label: 'Vélo', value: 'velo' },
    ]);
    await fixture.whenStable();
    expect(select().value).toContain('velo');
  });

  it('should be disabled when asked', async () => {
    expect(select().disabled).toBe(false);
    fixture.componentRef.setInput('disabled', true);
    await fixture.whenStable();
    expect(select().disabled).toBe(true);
  });

  it('should show an error only once touched', async () => {
    fixture.componentRef.setInput('errors', [{ kind: 'required', message: 'Lieu obligatoire.' }]);
    await fixture.whenStable();
    expect((fixture.nativeElement as HTMLElement).textContent).not.toContain('Lieu obligatoire.');

    fixture.componentRef.setInput('touched', true);
    await fixture.whenStable();
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Lieu obligatoire.');
  });

  it('should start on a disabled "Sélectionnez une option" when no option is empty', () => {
    const premiere = select().options[0];
    expect(premiere.textContent!.trim()).toBe('Sélectionnez une option');
    expect(premiere.disabled).toBe(true);
    expect(select().value).toBe('');
  });

  it('should let an option with an empty value stand for "no choice"', async () => {
    fixture.componentRef.setInput('options', [
      { label: 'Vélo', value: 'velo' },
      { label: 'Autre', value: '' },
    ]);
    await fixture.whenStable();
    expect(Array.from(select().options).map((o) => o.textContent!.trim())).toEqual(['Vélo', 'Autre']);
    expect(select().selectedOptions[0].textContent!.trim()).toBe('Autre');
  });

  it('should show "Sélectionnez une option" when the value matches no option', async () => {
    // Par exemple un lieu supprimé du référentiel mais encore présent dans la saisie.
    fixture.componentRef.setInput('value', 'agence-nantes');
    await fixture.whenStable();
    expect(select().selectedOptions[0].textContent!.trim()).toBe('Sélectionnez une option');
    expect(fixture.componentInstance.value()).toBe('agence-nantes');
  });

  it('should show "Sélectionnez une option" for an unknown value even when an option is empty', async () => {
    fixture.componentRef.setInput('options', [
      { label: 'Vélo', value: 'velo' },
      { label: 'Autre', value: '' },
    ]);
    fixture.componentRef.setInput('value', 'trottinette');
    await fixture.whenStable();
    expect(select().selectedOptions[0].textContent!.trim()).toBe('Sélectionnez une option');
  });

  it('should write the chosen option into the model', () => {
    select().value = 'velo';
    select().dispatchEvent(new Event('change'));
    expect(fixture.componentInstance.value()).toBe('velo');
  });
});
