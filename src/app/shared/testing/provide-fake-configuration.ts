import { HttpErrorResponse } from '@angular/common/http';
import { computed, inject, Provider, signal } from '@angular/core';
import type { JourType, LieuDistance, SemaineType } from '../configuration-store';
import { ConfigurationStore } from '../configuration-store';
import { ReferentielStore } from '../referentiel-store';

/**
 * Faux `ConfigurationStore` : configuration en mémoire, aucun appel HTTP.
 * Les enregistrements aboutissent tout de suite, sauf après {@link failSavesWith}.
 */
export class FakeConfigurationStore {
  private readonly referentiels = inject(ReferentielStore);
  private readonly distances = signal<Record<string, number>>({});
  private readonly semaine = signal<SemaineType | undefined>(undefined);
  private saveError: HttpErrorResponse | undefined;

  readonly lieux = computed<LieuDistance[]>(() =>
    this.referentiels.lieuOptions().map((option) => {
      const value = String(option.value ?? '');
      const distance = this.distances()[value] ?? 0;
      return { value, label: option.label, distance, allerRetour: distance * 2 };
    }),
  );

  readonly semaineType = this.semaine.asReadonly();

  distance(lieu: string): number {
    return this.distances()[lieu] ?? 0;
  }

  allerRetour(lieu: string): number {
    return this.distance(lieu) * 2;
  }

  jourType(index: number): JourType | undefined {
    return this.semaine()?.[index];
  }

  save(lieu: string, distance: number): Promise<void> {
    if (this.saveError) {
      return Promise.reject(this.saveError);
    }
    this.distances.update((actuelles) => ({ ...actuelles, [lieu]: distance }));
    return Promise.resolve();
  }

  saveSemaineType(semaine: SemaineType): Promise<void> {
    if (this.saveError) {
      return Promise.reject(this.saveError);
    }
    this.semaine.set(semaine.map((jour) => ({ ...jour })));
    return Promise.resolve();
  }

  /** Fait échouer les enregistrements suivants comme une réponse `ProblemDetail` de l'API. */
  failSavesWith(detail: string, status = 400): void {
    this.saveError = new HttpErrorResponse({
      status,
      error: { title: 'Bad Request', status, detail },
    });
  }
}

/** À utiliser avec {@link provideFakeReferentiels} : le faux store en lit les lieux. */
export function provideFakeConfiguration(): Provider {
  return { provide: ConfigurationStore, useClass: FakeConfigurationStore };
}
