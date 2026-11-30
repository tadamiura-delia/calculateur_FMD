import { Component, inject } from '@angular/core';
import { ToasterService } from './toaster-service';

/**
 * Pile de messages éphémères, en bas à droite de l'écran.
 *
 * La zone `aria-live` est toujours présente dans le DOM, même vide : c'est ce qui
 * permet aux lecteurs d'écran d'annoncer les messages ajoutés ensuite.
 */
@Component({
  selector: 'app-toaster',
  styleUrl: './toaster.css',
  template: `
    <div class="toaster" aria-live="polite">
      @for (toast of toaster.toasts(); track toast.id) {
        <div
          class="fr-alert fr-alert--sm toaster__toast"
          [class.fr-alert--error]="toast.type === 'error'"
          [class.fr-alert--success]="toast.type === 'success'"
          (pointerenter)="toaster.pause(toast.id)"
          (pointerleave)="toaster.resume(toast.id)"
          (focusin)="toaster.pause(toast.id)"
          (focusout)="toaster.resume(toast.id)"
        >
          <p>{{ toast.message }}</p>
          <button
            type="button"
            class="fr-btn--close fr-btn"
            title="Masquer le message"
            (click)="toaster.close(toast.id)"
          >
            Masquer le message
          </button>
        </div>
      }
    </div>
  `,
})
export class Toaster {
  protected readonly toaster = inject(ToasterService);
}
