import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Button, type ButtonVariant } from './button';
import { FIELD } from './field';
import { Alert, Badge } from './surface';

@Component({
  imports: [Button, FIELD, Badge, Alert],
  template: `
    <button appButton class="w-full" [variant]="variant()" type="button">Action</button>
    <input appInput aria-invalid="true" />
    <span appBadge variant="secondary">Système</span>
    <div appAlert variant="destructive">Erreur</div>
  `,
})
class Host {
  readonly variant = signal<ButtonVariant>('default');
}

describe('Briques ui', () => {
  async function render() {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    return { fixture, element: fixture.nativeElement as HTMLElement };
  }

  it('should apply the button variant and keep the classes set by the caller', async () => {
    const { fixture, element } = await render();
    const button = element.querySelector('button')!;
    expect(button.classList).toContain('bg-primary');
    expect(button.classList).toContain('w-full');

    fixture.componentInstance.variant.set('outline');
    await fixture.whenStable();
    expect(button.classList).not.toContain('bg-primary');
    expect(button.classList).toContain('border-input');
    expect(button.classList).toContain('w-full');
  });

  it('should style an invalid input through aria-invalid', async () => {
    const { element } = await render();
    expect(element.querySelector('input')!.classList).toContain('aria-invalid:border-destructive');
  });

  it('should apply badge and alert variants', async () => {
    const { element } = await render();
    expect(element.querySelector('[appBadge]')!.classList).toContain('bg-secondary');
    expect(element.querySelector('[appAlert]')!.classList).toContain('border-l-destructive');
  });
});
