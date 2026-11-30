import { Service, signal } from '@angular/core';

export type ToastType = 'error' | 'success';

/** Message éphémère affiché par le {@link Toaster}. */
export interface Toast {
  readonly id: number;
  readonly type: ToastType;
  readonly message: string;
}

/** Durée d'affichage d'un message de succès, en millisecondes. */
export const SUCCESS_DURATION_MS = 5000;

/**
 * Messages éphémères de l'application.
 *
 * Les erreurs restent affichées jusqu'à ce que l'utilisateur les ferme : les faire
 * disparaître seules risquerait de ne pas laisser le temps de les lire (WCAG 2.2.1).
 * Les succès disparaissent après {@link SUCCESS_DURATION_MS}, sauf pendant une pause
 * (survol ou focus sur le message).
 */
@Service()
export class ToasterService {
  private readonly toastsState = signal<readonly Toast[]>([]);
  readonly toasts = this.toastsState.asReadonly();

  private nextId = 1;
  private readonly timers = new Map<number, ReturnType<typeof setTimeout>>();

  showError(message: string): void {
    this.add('error', message);
  }

  showSuccess(message: string): void {
    const toast = this.add('success', message);
    this.startTimer(toast.id);
  }

  close(id: number): void {
    this.stopTimer(id);
    this.toastsState.update((toasts) => toasts.filter((toast) => toast.id !== id));
  }

  /** Suspend la disparition automatique d'un message. */
  pause(id: number): void {
    this.stopTimer(id);
  }

  /** Relance la disparition automatique d'un message de succès, pour une durée complète. */
  resume(id: number): void {
    const toast = this.toastsState().find((t) => t.id === id);
    if (toast?.type === 'success' && !this.timers.has(id)) {
      this.startTimer(id);
    }
  }

  private add(type: ToastType, message: string): Toast {
    const toast: Toast = { id: this.nextId++, type, message };
    this.toastsState.update((toasts) => [...toasts, toast]);
    return toast;
  }

  private startTimer(id: number): void {
    this.timers.set(
      id,
      setTimeout(() => this.close(id), SUCCESS_DURATION_MS),
    );
  }

  private stopTimer(id: number): void {
    clearTimeout(this.timers.get(id));
    this.timers.delete(id);
  }
}
