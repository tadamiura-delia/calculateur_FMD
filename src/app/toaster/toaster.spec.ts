import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Toaster } from './toaster';
import { ToasterService } from './toaster-service';

describe('Toaster', () => {
  let fixture: ComponentFixture<Toaster>;
  let service: ToasterService;
  let element: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [Toaster] }).compileComponents();
    fixture = TestBed.createComponent(Toaster);
    service = TestBed.inject(ToasterService);
    element = fixture.nativeElement as HTMLElement;
    await fixture.whenStable();
  });

  const toastElements = () =>
    Array.from(element.querySelectorAll<HTMLElement>('[data-type]'));

  it('should always render an empty polite live region', () => {
    const region = element.querySelector('[aria-live]');
    expect(region?.getAttribute('aria-live')).toBe('polite');
    expect(toastElements().length).toBe(0);
  });

  it('should display an error message as an error alert', async () => {
    service.showError('Impossible de charger les référentiels');
    await fixture.whenStable();

    const [toast] = toastElements();
    expect(toast.dataset['type']).toBe('error');
    expect(toast.textContent).toContain('Erreur :');
    expect(toast.textContent).toContain('Impossible de charger les référentiels');
  });

  it('should display a success message as a success alert', async () => {
    service.showSuccess('Distance enregistrée');
    await fixture.whenStable();

    const [toast] = toastElements();
    expect(toast.dataset['type']).toBe('success');
    expect(toast.textContent).toContain('Succès :');
  });

  it('should close a message with its close button', async () => {
    service.showError('Échec');
    await fixture.whenStable();

    const button = element.querySelector<HTMLButtonElement>('[data-type] button');
    expect(button?.textContent?.trim()).toBe('Masquer le message');
    button?.click();
    await fixture.whenStable();

    expect(toastElements().length).toBe(0);
    expect(service.toasts()).toEqual([]);
  });

  it('should pause the success timer while the message has focus', async () => {
    service.showSuccess('Enregistré');
    await fixture.whenStable();
    const pause = vi.spyOn(service, 'pause');
    const resume = vi.spyOn(service, 'resume');

    const [toast] = toastElements();
    toast.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
    toast.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));

    const id = service.toasts()[0].id;
    expect(pause).toHaveBeenCalledWith(id);
    expect(resume).toHaveBeenCalledWith(id);
  });
});
