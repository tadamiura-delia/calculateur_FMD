import { HttpClient, HttpErrorResponse, httpResource } from '@angular/common/http';
import { computed, effect, inject, Service } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { ToasterService } from '../toaster/toaster-service';
import { extractErrorDetail } from './api-error';
import { ReferentielStore } from './referentiel-store';

/** Un lieu de travail et la distance qui lui est associée. */
export interface LieuDistance {
  value: string;
  label: string;
  /** Distance simple, en km. */
  distance: number;
  /** Distance aller-retour, en km. */
  allerRetour: number;
}

/** Lieu et moyen de transport habituels d'un jour de la semaine. */
export interface JourType {
  lieu: string;
  /** Code du moyen de transport, `''` pour « Autre » (aucun moyen indemnisé). */
  transport: string;
}

/**
 * Semaine type : sept entrées indexées comme `Date.getDay()`, donc
 * 0 pour dimanche et 6 pour samedi.
 */
export type SemaineType = readonly JourType[];

/** Distance d'un lieu, telle qu'échangée avec `/api/me/distances`. */
interface DistanceLieuDto {
  lieuCode: string;
  libelle: string;
  distanceKm: number;
}

/** Un jour de la semaine type, tel qu'échangé avec `/api/me/semaine-type`. */
interface JourTypeDto {
  /** Indice du jour, comme `Date.getDay()`. */
  jour: number;
  lieuCode: string;
  /** `null` pour « Autre » : aucun moyen de transport indemnisé. */
  transportCode: string | null;
}

/** Distance simple par code de lieu. */
function toDistancesParLieu(raw: unknown): Record<string, number> {
  const distances: Record<string, number> = {};
  for (const dto of raw as readonly DistanceLieuDto[]) {
    distances[dto.lieuCode] = dto.distanceKm;
  }
  return distances;
}

/** Range chaque jour à son indice : on ne se fie pas à l'ordre du tableau reçu. */
function toSemaineType(raw: unknown): SemaineType {
  const semaine: JourType[] = Array.from({ length: 7 }, () => ({ lieu: '', transport: '' }));
  for (const dto of raw as readonly JourTypeDto[]) {
    semaine[dto.jour] = { lieu: dto.lieuCode, transport: dto.transportCode ?? '' };
  }
  return semaine;
}

function toJoursTypeDto(semaine: SemaineType): JourTypeDto[] {
  return semaine.map((jour, index) => ({
    jour: index,
    lieuCode: jour.lieu,
    transportCode: jour.transport || null,
  }));
}

/**
 * Configuration de l'utilisateur connecté : distances par lieu de travail et
 * semaine type, chargées depuis l'API et enregistrées par elle.
 *
 * Un lieu ne porte qu'une seule distance : l'enregistrer une seconde fois
 * remplace la précédente. Un lieu jamais configuré vaut 0.
 *
 * Les valeurs exposées sont celles confirmées par le serveur : un enregistrement
 * ne modifie le store qu'à réception de la réponse.
 */
@Service()
export class ConfigurationStore {
  private readonly http = inject(HttpClient);
  private readonly toaster = inject(ToasterService);
  private readonly referentiels = inject(ReferentielStore);

  private readonly distancesResource = httpResource(() => '/api/me/distances', {
    parse: toDistancesParLieu,
  });

  /** Répond 404 tant que l'utilisateur n'a jamais enregistré de semaine type. */
  private readonly semaineResource = httpResource(() => '/api/me/semaine-type', {
    parse: toSemaineType,
  });

  /** Distance simple par lieu. Une clé absente signifie « jamais configuré ». */
  private readonly distances = computed<Record<string, number>>(() =>
    this.distancesResource.hasValue() ? (this.distancesResource.value() ?? {}) : {},
  );

  /** Tous les lieux connus, configurés ou non, dans l'ordre du référentiel. */
  readonly lieux = computed<LieuDistance[]>(() => {
    const distances = this.distances();
    return this.referentiels.lieuOptions().map((option) => {
      const value = String(option.value ?? '');
      const distance = distances[value] ?? 0;
      return { value, label: option.label, distance, allerRetour: distance * 2 };
    });
  });

  /** Semaine type enregistrée, ou `undefined` si aucune ne l'a jamais été. */
  readonly semaineType = computed<SemaineType | undefined>(() =>
    this.semaineResource.hasValue() ? this.semaineResource.value() : undefined,
  );

  constructor() {
    effect(() => {
      const error = this.distancesResource.error();
      if (error) {
        this.toaster.showError(`Impossible de charger vos distances : ${extractErrorDetail(error)}`);
      }
    });
    effect(() => {
      const error = this.semaineResource.error();
      // 404 : semaine jamais enregistrée, ce n'est pas une erreur.
      if (error && !(error instanceof HttpErrorResponse && error.status === 404)) {
        this.toaster.showError(
          `Impossible de charger votre semaine type : ${extractErrorDetail(error)}`,
        );
      }
    });
  }

  /** Distance simple d'un lieu, 0 s'il n'a jamais été configuré. */
  distance(lieu: string): number {
    return this.distances()[lieu] ?? 0;
  }

  /** Distance aller-retour d'un lieu, 0 s'il n'a jamais été configuré. */
  allerRetour(lieu: string): number {
    return this.distance(lieu) * 2;
  }

  /**
   * Enregistre la distance d'un lieu, en remplaçant celle déjà enregistrée.
   * La promesse est rejetée avec l'erreur HTTP si l'API refuse.
   */
  async save(lieu: string, distance: number): Promise<void> {
    const dto = await firstValueFrom(
      this.http.put<DistanceLieuDto>(`/api/me/distances/${encodeURIComponent(lieu)}`, {
        distanceKm: distance,
      }),
    );
    this.distancesResource.set({ ...this.distances(), [dto.lieuCode]: dto.distanceKm });
  }

  /** Habitudes d'un jour de la semaine, `undefined` faute de semaine type. */
  jourType(index: number): JourType | undefined {
    return this.semaineType()?.[index];
  }

  /**
   * Remplace la semaine type par celle fournie. Le serveur impose samedi et
   * dimanche : le store reprend la semaine qu'il renvoie.
   * La promesse est rejetée avec l'erreur HTTP si l'API refuse.
   */
  async saveSemaineType(semaine: SemaineType): Promise<void> {
    const jours = await firstValueFrom(
      this.http.put<JourTypeDto[]>('/api/me/semaine-type', { jours: toJoursTypeDto(semaine) }),
    );
    this.semaineResource.set(toSemaineType(jours));
  }
}
