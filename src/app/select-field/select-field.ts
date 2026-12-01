import { Component, computed, input, model, output } from '@angular/core';
import type { FormValueControl, ValidationError } from '@angular/forms/signals';
import { FIELD, type SelectOption } from '../ui/field';

/**
 * Liste déroulante native branchée sur les Signal Forms (`[formField]`),
 * jumelle de `TextField`.
 *
 * Tant qu'aucune option n'a la valeur `''`, une première option désactivée
 * « Sélectionnez une option » représente l'absence de choix. Une option de
 * valeur `''` (« Autre » pour les transports) tient ce rôle à sa place.
 *
 * La sélection est portée par `[selected]` sur chaque option : elle reste
 * juste même quand les options (chargées depuis l'API) arrivent après la valeur.
 *
 * Une valeur qui ne correspond à aucune option (lieu supprimé du référentiel,
 * options pas encore chargées) affiche aussi « Sélectionnez une option », au
 * lieu de laisser le navigateur montrer la première option venue.
 */
@Component({
  selector: 'app-select-field',
  imports: [FIELD],
  host: { class: 'block space-y-2' },
  template: `
    <label appLabel [for]="inputId()" [class.sr-only]="labelSrOnly()">{{ label() }}</label>
    <select
      appInput
      #liste
      [id]="inputId()"
      [name]="inputId()"
      [required]="required()"
      [disabled]="disabled()"
      [attr.aria-invalid]="message() ? true : null"
      [attr.aria-describedby]="describedBy()"
      (change)="value.set(liste.value)"
      (focusout)="touch.emit()"
    >
      @if (hasPlaceholder() || !isValeurConnue()) {
        <option value="" disabled [selected]="!isValeurConnue()">Sélectionnez une option</option>
      }
      @for (option of options(); track option.value) {
        <option [value]="option.value" [selected]="option.value === value()">
          {{ option.label }}
        </option>
      }
    </select>
    @if (hint()) {
      <p appFieldHint [id]="inputId() + '-hint'">{{ hint() }}</p>
    }
    @if (message(); as message) {
      <p appFieldError [id]="inputId() + '-message'">{{ message }}</p>
    }
  `,
})
export class SelectField implements FormValueControl<string> {
  readonly value = model.required<string>();

  readonly label = input.required<string>();
  readonly inputId = input.required<string>();
  readonly options = input.required<readonly SelectOption[]>();
  readonly hint = input<string | undefined>(undefined);
  /** Dans un tableau, l'en-tête de colonne porte déjà l'intitulé visible. */
  readonly labelSrOnly = input(false);

  // Entrées et sorties alimentées automatiquement par la directive `[formField]`.
  readonly errors = input<readonly ValidationError.WithOptionalFieldTree[]>([]);
  readonly required = input(false);
  readonly disabled = input(false);
  readonly touched = input(false);
  readonly touch = output<void>();

  protected readonly hasPlaceholder = computed(() =>
    this.options().every((option) => option.value !== ''),
  );

  /** Vrai si la valeur courante correspond à l'une des options. */
  protected readonly isValeurConnue = computed(() =>
    this.options().some((option) => option.value === this.value()),
  );

  protected readonly message = computed(() =>
    this.touched() ? this.errors()[0]?.message : undefined,
  );

  protected readonly describedBy = computed(
    () =>
      [this.hint() && `${this.inputId()}-hint`, this.message() && `${this.inputId()}-message`]
        .filter(Boolean)
        .join(' ') || null,
  );
}
