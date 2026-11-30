import { TestBed } from '@angular/core/testing';
import { AdminReferentiels } from './admin-referentiels';

describe('AdminReferentiels', () => {
  it('should display the page title', async () => {
    await TestBed.configureTestingModule({ imports: [AdminReferentiels] }).compileComponents();
    const fixture = TestBed.createComponent(AdminReferentiels);
    await fixture.whenStable();

    const titre = (fixture.nativeElement as HTMLElement).querySelector('h1');
    expect(titre?.textContent).toContain('Administration des référentiels');
  });
});
