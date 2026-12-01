import { Component, inject } from '@angular/core';
import { Button } from '../ui/button';
import { Alert } from '../ui/surface';
import { ToasterService } from './toaster-service';

/**
 * Pile de messages éphémères, en bas à droite de l'écran.
 *
 * La zone `aria-live` est toujours présente dans le DOM, même vide : c'est ce qui
 * permet aux lecteurs d'écran d'annoncer les messages ajoutés ensuite. Le type du
 * message est porté par la couleur et l'icône, et répété en texte masqué
 * (« Erreur : », « Succès : ») pour ne pas reposer sur la couleur seule.
 */
@Component({
  selector: 'app-toaster',
  imports: [Alert, Button],
  template: `
    <div
      class="fixed right-4 bottom-4 z-[1000] flex w-[min(26rem,calc(100vw-2rem))] flex-col gap-3 font-sans sm:right-6 sm:bottom-6"
      aria-live="polite">
      @for (toast of toaster.toasts(); track toast.id) {
        <div
          appAlert
          [variant]="toast.type === 'error' ? 'destructive' : 'success'"
          [attr.data-type]="toast.type"
          class="flex items-start gap-3 shadow-lg"
          (pointerenter)="toaster.pause(toast.id)"
          (pointerleave)="toaster.resume(toast.id)"
          (focusin)="toaster.pause(toast.id)"
          (focusout)="toaster.resume(toast.id)">
          @if (toast.type === 'error') {
            <svg class="mt-0.5 size-5 shrink-0 text-destructive" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <path fill-rule="evenodd" d="M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0Zm-8-5a.75.75 0 0 1 .75.75v4.5a.75.75 0 0 1-1.5 0v-4.5A.75.75 0 0 1 10 5Zm0 10a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z" clip-rule="evenodd" />
            </svg>
          } @else {
            <svg class="mt-0.5 size-5 shrink-0 text-green-700" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <path fill-rule="evenodd" d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16Zm3.857-9.809a.75.75 0 0 0-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 1 0-1.06 1.061l2.5 2.5a.75.75 0 0 0 1.137-.089l4-5.5Z" clip-rule="evenodd" />
            </svg>
          }
          <p class="m-0 flex-1 pt-0.5">
            <span class="sr-only">{{ toast.type === 'error' ? 'Erreur :' : 'Succès :' }}</span>
            {{ toast.message }}
          </p>
          <button
            appButton
            variant="ghost"
            size="icon"
            type="button"
            class="-my-1.5 -mr-2 shrink-0"
            title="Masquer le message"
            (click)="toaster.close(toast.id)">
            <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <path d="M6.28 5.22a.75.75 0 0 0-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 1 0 1.06 1.06L10 11.06l3.72 3.72a.75.75 0 1 0 1.06-1.06L11.06 10l3.72-3.72a.75.75 0 0 0-1.06-1.06L10 8.94 6.28 5.22Z" />
            </svg>
            <span class="sr-only">Masquer le message</span>
          </button>
        </div>
      }
    </div>
  `,
})
export class Toaster {
  protected readonly toaster = inject(ToasterService);
}
