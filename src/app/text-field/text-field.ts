import { Component, computed, input, model, output } from '@angular/core';
import type { FormValueControl, ValidationError } from '@angular/forms/signals';
import { FIELD } from '../ui/field';

export type TextFieldType = 'text' | 'number' | 'email' | 'tel' | 'url' | 'password';
export type TextFieldInputMode = 'text' | 'decimal' | 'numeric' | 'tel' | 'email' | 'url';

/**
 * Champ de saisie branché sur les Signal Forms (`[formField]`), frère de
 * `DateField` et `SelectField` : intitulé, aide et message d'erreur reliés au
 * champ par `for` et `aria-describedby`.
 *
 * La valeur reste une chaîne, même pour un nombre : c'est le contrat attendu
 * par les formulaires qui l'utilisent (conversion au moment de l'envoi).
 */
@Component({
  selector: 'app-text-field',
  imports: [FIELD],
  host: { class: 'block space-y-2' },
  template: `
    <label appLabel [for]="inputId()" [class.sr-only]="labelSrOnly()">{{ label() }}</label>
    <input
      appInput
      #champ
      [type]="type()"
      [id]="inputId()"
      [name]="inputId()"
      [attr.placeholder]="placeholder() ?? null"
      [attr.inputmode]="inputMode() ?? null"
      [attr.maxlength]="maxLength() ?? null"
      [required]="required()"
      [disabled]="disabled()"
      [attr.aria-invalid]="message() ? true : null"
      [attr.aria-describedby]="describedBy()"
      [value]="value()"
      (input)="value.set(champ.value)"
      (focusout)="touch.emit()"
    />
    @if (hint()) {
      <p appFieldHint [id]="inputId() + '-hint'">{{ hint() }}</p>
    }
    @if (message(); as message) {
      <p appFieldError [id]="inputId() + '-message'">{{ message }}</p>
    }
  `,
})
export class TextField implements FormValueControl<string> {
  readonly value = model.required<string>();

  readonly label = input.required<string>();
  readonly inputId = input.required<string>();
  readonly type = input<TextFieldType>('text');
  readonly hint = input<string | undefined>(undefined);
  readonly placeholder = input<string | undefined>(undefined);
  readonly inputMode = input<TextFieldInputMode | undefined>(undefined);
  readonly labelSrOnly = input(false);

  // Entrées et sorties alimentées automatiquement par la directive `[formField]`.
  // `maxLength` en fait partie : il vient du validateur `maxLength()` du
  // schéma, Angular interdisant de le lier à la main sur un `[formField]`.
  readonly maxLength = input<number | undefined>(undefined);
  readonly errors = input<readonly ValidationError.WithOptionalFieldTree[]>([]);
  readonly required = input(false);
  readonly disabled = input(false);
  readonly touched = input(false);
  readonly touch = output<void>();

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
