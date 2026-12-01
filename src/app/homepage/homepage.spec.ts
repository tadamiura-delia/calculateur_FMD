import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideFakeConfiguration } from '../shared/testing/provide-fake-configuration';
import { provideFakeReferentiels } from '../shared/testing/provide-fake-referentiels';
import { Homepage } from './homepage';

describe('Homepage', () => {
  let component: Homepage;
  let fixture: ComponentFixture<Homepage>;
  let host: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Homepage],
      providers: [provideFakeReferentiels(), provideFakeConfiguration()],
    }).compileComponents();
    fixture = TestBed.createComponent(Homepage);
    component = fixture.componentInstance;
    host = fixture.nativeElement as HTMLElement;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should show the period form, and no calendar yet', () => {
    expect(host.querySelector('app-period-form')).toBeTruthy();
    expect(host.querySelector('table')).toBeNull();
  });

  /** Remplit les deux champs visibles en JJ/MM/AAAA, puis soumet. */
  async function validatePeriode(from: string, to: string) {
    const debut = host.querySelector('#from') as HTMLInputElement;
    const fin = host.querySelector('#to') as HTMLInputElement;
    debut.value = from;
    debut.dispatchEvent(new Event('input'));
    fin.value = to;
    fin.dispatchEvent(new Event('input'));
    await fixture.whenStable();

    host.querySelector('form')!.dispatchEvent(new Event('submit'));
    await fixture.whenStable();
  }

  it('should hand the validated period over to the calendar', async () => {
    await validatePeriode('01/01/2026', '31/03/2026');

    expect(host.querySelectorAll('tbody tr').length).toBe(31 + 28 + 31);
    expect(host.querySelector('[appCard]')!.textContent).toContain('Total : 0 km');
  });

  it('should clear the calendar when a later period is invalid', async () => {
    await validatePeriode('01/01/2026', '31/03/2026');
    expect(host.querySelectorAll('tbody tr').length).toBe(31 + 28 + 31);

    await validatePeriode('15/01/2026', '31/03/2026');
    expect(host.querySelector('table')).toBeNull();
  });
});
