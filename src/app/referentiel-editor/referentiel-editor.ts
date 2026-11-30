import { Component, computed, inject, input, signal, viewChild } from '@angular/core';
import {
  disabled,
  form,
  FormField,
  FormRoot,
  maxLength,
  pattern,
  required,
} from '@angular/forms/signals';
import {
  DsfrBadgeComponent,
  DsfrButtonComponent,
  DsfrModalComponent,
  DsfrTableComponent,
  type DsfrColumn,
  type DsfrModalAction,
} from '@edugouvfr/ngx-dsfr';
import { extractErrorDetail } from '../shared/api-error';
import { ReferentielAdmin, type TypeReferentiel } from '../shared/referentiel-admin';
import { ReferentielStore } from '../shared/referentiel-store';
import { TextField } from '../text-field/text-field';
import { ToasterService } from '../toaster/toaster-service';

/** Un élément de référentiel, lieu de travail ou moyen de transport. */
interface ElementReferentiel {
  code: string;
  libelle: string;
  ordre: number;
  /** Lieu indispensable au fonctionnement : il ne peut pas être supprimé. */
  systeme: boolean;
}

/** Codes : minuscules, chiffres et tirets, comme `agence-rennes` (règle de l'API). */
const CODE_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const ORDRE_PATTERN = /^\d+$/;

/** Libellés propres à chaque référentiel. */
const LIBELLES: Record<TypeReferentiel, { titre: string; element: string }> = {
  lieux: { titre: 'Lieux de travail', element: 'Lieu de travail' },
  transports: { titre: 'Moyens de transport', element: 'Moyen de transport' },
};

const SAISIE_VIDE = { code: '', libelle: '', ordre: '' };

/**
 * Gestion d'un référentiel par l'administrateur : un formulaire d'ajout et de
 * modification, puis le tableau des éléments avec leurs actions.
 */
@Component({
  selector: 'app-referentiel-editor',
  imports: [
    TextField,
    FormField,
    FormRoot,
    DsfrBadgeComponent,
    DsfrButtonComponent,
    DsfrModalComponent,
    DsfrTableComponent,
  ],
  templateUrl: './referentiel-editor.html',
})
export class ReferentielEditor {
  readonly type = input.required<TypeReferentiel>();

  private readonly referentiels = inject(ReferentielStore);
  private readonly admin = inject(ReferentielAdmin);
  private readonly toaster = inject(ToasterService);

  protected readonly libelles = computed(() => LIBELLES[this.type()]);

  protected readonly elements = computed<ElementReferentiel[]>(() =>
    this.type() === 'lieux'
      ? this.referentiels.lieux().map((lieu) => ({ ...lieu }))
      : this.referentiels.transports().map((transport) => ({ ...transport, systeme: false })),
  );

  protected readonly colonnes: DsfrColumn[] = [
    { field: 'code', label: 'Code' },
    { field: 'libelle', label: 'Libellé' },
    { field: 'ordre', label: 'Ordre' },
    { field: 'actions', label: 'Actions' },
  ];

  /** Code de l'élément en cours de modification, `undefined` en ajout. */
  protected readonly codeEnModification = signal<string | undefined>(undefined);

  /** Chaînes : `dsfr-form-input` est un contrôle `string`, même pour l'ordre. */
  private readonly saisie = signal({ ...SAISIE_VIDE });

  protected readonly elementForm = form(this.saisie, (path) => {
    required(path.code, { message: 'Indiquez un code.' });
    pattern(path.code, CODE_PATTERN, {
      message: 'Utilisez des minuscules, des chiffres et des tirets, par exemple agence-rennes.',
    });
    maxLength(path.code, 50, { message: 'Le code compte au plus 50 caractères.' });
    // Le code identifie l'élément : l'API ne permet pas de le changer.
    disabled(path.code, { when: () => this.codeEnModification() !== undefined });

    required(path.libelle, { message: 'Indiquez un libellé.' });
    maxLength(path.libelle, 255, { message: 'Le libellé compte au plus 255 caractères.' });

    required(path.ordre, { message: "Indiquez l'ordre d'affichage." });
    pattern(path.ordre, ORDRE_PATTERN, { message: 'Indiquez un nombre entier, 0 ou plus.' });
  });

  /** Élément dont la suppression attend confirmation. */
  protected readonly aSupprimer = signal<ElementReferentiel | undefined>(undefined);

  private readonly modaleSuppression = viewChild.required(DsfrModalComponent);

  protected readonly actionsSuppression: DsfrModalAction[] = [
    { label: 'Supprimer', callback: () => void this.confirmDelete() },
    { label: 'Annuler', variant: 'secondary', callback: () => this.aSupprimer.set(undefined) },
  ];

  protected edit(element: ElementReferentiel): void {
    this.codeEnModification.set(element.code);
    this.elementForm().reset({
      code: element.code,
      libelle: element.libelle,
      ordre: String(element.ordre),
    });
  }

  protected cancelEdit(): void {
    this.codeEnModification.set(undefined);
    this.elementForm().reset({ ...SAISIE_VIDE });
  }

  protected async onSubmit(): Promise<void> {
    this.elementForm().markAsTouched();
    if (!this.elementForm().valid()) {
      return;
    }

    const { code, libelle, ordre } = this.saisie();
    const element = { libelle: libelle.trim(), ordre: Number(ordre) };
    const codeEnModification = this.codeEnModification();
    const nom = this.libelles().element;
    try {
      if (codeEnModification === undefined) {
        await this.admin.create(this.type(), { code, ...element });
        this.toaster.showSuccess(`${nom} ajouté.`);
      } else {
        await this.admin.update(this.type(), codeEnModification, element);
        this.toaster.showSuccess(`${nom} modifié.`);
      }
      this.cancelEdit();
    } catch (error) {
      this.toaster.showError(`${nom} non enregistré : ${extractErrorDetail(error)}`);
    }
  }

  protected askDelete(element: ElementReferentiel): void {
    this.aSupprimer.set(element);
    this.modaleSuppression().open();
  }

  protected async confirmDelete(): Promise<void> {
    const element = this.aSupprimer();
    this.aSupprimer.set(undefined);
    if (!element) {
      return;
    }
    const nom = this.libelles().element;
    try {
      await this.admin.delete(this.type(), element.code);
      this.toaster.showSuccess(`${nom} supprimé.`);
      if (this.codeEnModification() === element.code) {
        this.cancelEdit();
      }
    } catch (error) {
      this.toaster.showError(`${nom} non supprimé : ${extractErrorDetail(error)}`);
    }
  }
}
