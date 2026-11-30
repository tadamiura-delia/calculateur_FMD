import { TestBed } from '@angular/core/testing';
import { ReferentielAdmin } from '../shared/referentiel-admin';
import { provideFakeReferentiels } from '../shared/testing/provide-fake-referentiels';
import { AdminReferentiels } from './admin-referentiels';

describe('AdminReferentiels', () => {
  it('should display the title and one editor per referential', async () => {
    await TestBed.configureTestingModule({
      imports: [AdminReferentiels],
      providers: [provideFakeReferentiels(), { provide: ReferentielAdmin, useValue: {} }],
    }).compileComponents();
    const fixture = TestBed.createComponent(AdminReferentiels);
    await fixture.whenStable();

    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelector('h1')?.textContent).toContain('Administration des référentiels');
    expect(Array.from(element.querySelectorAll('h2.fr-h4')).map((h) => h.textContent?.trim())).toEqual([
      'Lieux de travail',
      'Moyens de transport',
    ]);
  });
});
