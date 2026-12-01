import { Directive } from '@angular/core';

/** Option d'une liste déroulante. */
export interface SelectOption {
  readonly label: string;
  readonly value: string;
}

/** Intitulé d'un champ : `<label appLabel for="…">`. */
@Directive({
  selector: 'label[appLabel], legend[appLabel]',
  host: { class: 'block text-sm font-medium leading-none text-foreground' },
})
export class Label {}

/**
 * Champ de saisie ou liste déroulante native, au style de l'input shadcn.
 *
 * La bordure utilise `--input`, foncé exprès pour atteindre le contraste 3:1
 * exigé pour les composants d'interface (WCAG 1.4.11). Un champ en erreur
 * se signale par `aria-invalid="true"`.
 */
@Directive({
  selector: 'input[appInput], select[appInput], textarea[appInput]',
  host: {
    class:
      'block h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm text-foreground shadow-sm ' +
      'transition-colors placeholder:text-muted-foreground ' +
      'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ' +
      'disabled:cursor-not-allowed disabled:opacity-50 [&[readonly]]:bg-muted ' +
      'aria-invalid:border-destructive aria-invalid:outline-destructive',
  },
})
export class Input {}

/** Texte d'aide sous un champ, à relier via `aria-describedby`. */
@Directive({
  selector: '[appFieldHint]',
  host: { class: 'text-sm text-muted-foreground' },
})
export class FieldHint {}

/** Message d'erreur sous un champ, à relier via `aria-describedby`. */
@Directive({
  selector: '[appFieldError]',
  host: { class: 'text-sm font-medium text-destructive' },
})
export class FieldError {}

export const FIELD = [Label, Input, FieldHint, FieldError] as const;
