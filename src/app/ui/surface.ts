import { Directive, computed, input } from '@angular/core';

export type BadgeVariant = 'default' | 'secondary' | 'outline';

const BADGE_VARIANTS: Record<BadgeVariant, string> = {
  default: 'border-transparent bg-primary text-primary-foreground',
  secondary: 'border-transparent bg-secondary text-secondary-foreground',
  outline: 'border-border text-foreground',
};

/** Pastille : `<span appBadge variant="secondary">Système</span>`. */
@Directive({
  selector: '[appBadge]',
  host: { '[class]': 'classes()' },
})
export class Badge {
  readonly variant = input<BadgeVariant>('default');

  protected readonly classes = computed(
    () =>
      'inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold ' +
      BADGE_VARIANTS[this.variant()],
  );
}

/** Carte : bloc encadré pour regrouper un contenu (total, formulaire…). */
@Directive({
  selector: '[appCard]',
  host: {
    class: 'block rounded-xl border border-border bg-card p-6 text-card-foreground shadow',
  },
})
export class Card {}

export type AlertVariant = 'default' | 'success' | 'destructive';

const ALERT_VARIANTS: Record<AlertVariant, string> = {
  default: 'border-border text-foreground',
  success: 'border-l-4 border-border border-l-green-700 text-foreground',
  destructive: 'border-l-4 border-border border-l-destructive text-foreground',
};

/**
 * Message d'information, de succès ou d'erreur. Le rôle (`status`, `alert`)
 * reste à la charge de l'appelant, qui sait si le message doit interrompre.
 */
@Directive({
  selector: '[appAlert]',
  host: { '[class]': 'classes()' },
})
export class Alert {
  readonly variant = input<AlertVariant>('default');

  protected readonly classes = computed(
    () =>
      'block w-full rounded-lg border bg-background px-4 py-3 text-sm ' +
      ALERT_VARIANTS[this.variant()],
  );
}
