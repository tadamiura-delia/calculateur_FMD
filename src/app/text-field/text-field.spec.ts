import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TextField } from './text-field';

describe('TextField', () => {
  let fixture: ComponentFixture<TextField>;
  let host: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [TextField] }).compileComponents();
    fixture = TestBed.createComponent(TextField);
    fixture.componentRef.setInput('value', '');
    fixture.componentRef.setInput('label', 'Distance (km)');
    fixture.componentRef.setInput('inputId', 'distance');
    fixture.componentRef.setInput('hint', 'Au plus une décimale.');
    host = fixture.nativeElement as HTMLElement;
    await fixture.whenStable();
  });

  const champ = () => host.querySelector('input')!;

  it('should tie the label and the hint to the input', () => {
    expect(host.querySelector('label')!.getAttribute('for')).toBe('distance');
    expect(champ().id).toBe('distance');
    expect(champ().getAttribute('aria-describedby')).toBe('distance-hint');
    expect(host.querySelector('#distance-hint')!.textContent).toContain('Au plus une décimale.');
  });

  it('should write typed text into the model and display the model', async () => {
    champ().value = '12,5';
    champ().dispatchEvent(new Event('input'));
    expect(fixture.componentInstance.value()).toBe('12,5');

    fixture.componentRef.setInput('value', '7');
    await fixture.whenStable();
    expect(champ().value).toBe('7');
  });

  it('should flag the input and describe the error once touched', async () => {
    fixture.componentRef.setInput('errors', [{ kind: 'required', message: 'Distance obligatoire.' }]);
    await fixture.whenStable();
    expect(champ().hasAttribute('aria-invalid')).toBe(false);

    fixture.componentRef.setInput('touched', true);
    await fixture.whenStable();
    expect(champ().getAttribute('aria-invalid')).toBe('true');
    expect(champ().getAttribute('aria-describedby')).toBe('distance-hint distance-message');
    expect(host.querySelector('#distance-message')!.textContent).toContain('Distance obligatoire.');
  });

  it('should emit touch when focus leaves', () => {
    let touched = false;
    fixture.componentInstance.touch.subscribe(() => (touched = true));
    champ().dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
    expect(touched).toBe(true);
  });
});
