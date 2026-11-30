import { Component, inject, linkedSignal } from '@angular/core';
import { applyEach, disabled, form, FormField, required } from '@angular/forms/signals';
import { DsfrButtonComponent, DsfrTableComponent, type DsfrColumn } from '@edugouvfr/ngx-dsfr';
import { SelectField } from '../select-field/select-field';
import { ConfigurationStore, type SemaineType } from '../shared/configuration-store';
import { ReferentielStore } from '../shared/referentiel-store';
import { extractErrorDetail } from '../shared/api-error';
import { ToasterService } from '../toaster/toaster-service';
import { LIEU_CONGES_FERIE } from '../shared/travail-options';
import { isIndexWeekend, JOURS_DE_LA_SEMAINE } from '../shared/dates';

/** Une ligne de la semaine type. `index` suit la convention `Date.getDay()`. */
interface JourSemaine {
  index: number;
  nom: string;
  lieu: string;
  transport: string;
}

/** Les sept lignes, pré-remplies par la semaine type déjà enregistrée s'il y en a une. */
function createJoursPreRemplis(semaine: SemaineType | undefined): JourSemaine[] {
  return JOURS_DE_LA_SEMAINE.map(({ index, nom }) => {
    if (isIndexWeekend(index)) {
      return { index, nom, lieu: LIEU_CONGES_FERIE, transport: '' };
    }
    const jour = semaine?.[index];
    return { index, nom, lieu: jour?.lieu ?? '', transport: jour?.transport ?? '' };
  });
}

/** Semaine type : les habitudes de chaque jour, appliquées ensuite à une période. */
@Component({
  selector: 'app-week-template',
  imports: [SelectField, DsfrTableComponent, DsfrButtonComponent, FormField],
  templateUrl: './week-template.html',
})
export class WeekTemplate {
  private readonly store = inject(ConfigurationStore);
  private readonly toaster = inject(ToasterService);

  private readonly referentiels = inject(ReferentielStore);
  protected readonly lieuTravailOptions = this.referentiels.lieuOptions;
  protected readonly transportOptions = this.referentiels.transportOptions;

  protected readonly colonnes: DsfrColumn[] = [
    { field: 'nom', label: 'Jour' },
    { field: 'lieu', label: 'Lieu de travail' },
    { field: 'transport', label: 'Moyen de transport' },
  ];

  /**
   * `linkedSignal` : les lignes repartent de la semaine enregistrée, tout en
   * restant modifiables par le formulaire.
   */
  private readonly jours = linkedSignal<JourSemaine[]>(() =>
    createJoursPreRemplis(this.store.semaineType()),
  );

  protected readonly semaineForm = form(this.jours, (path) => {
    applyEach(path, (jour) => {
      // Samedi et dimanche ne se configurent pas : toute la ligne est figée.
      disabled(jour.lieu, { when: ({ valueOf }) => isIndexWeekend(valueOf(jour.index)) });
      disabled(jour.transport, { when: ({ valueOf }) => isIndexWeekend(valueOf(jour.index)) });
      // L'API exige un lieu pour chaque jour ; le week-end est déjà rempli.
      required(jour.lieu, { message: 'Sélectionnez un lieu de travail.' });
    });
  });

  /** Enregistre la semaine type, rangée par indice de jour, si chaque jour a un lieu. */
  protected async apply(): Promise<void> {
    this.semaineForm().markAsTouched();
    if (!this.semaineForm().valid()) {
      return;
    }

    const semaine: { lieu: string; transport: string }[] = Array.from({ length: 7 }, () => ({
      lieu: '',
      transport: '',
    }));
    for (const jour of this.jours()) {
      semaine[jour.index] = { lieu: jour.lieu, transport: jour.transport };
    }
    try {
      await this.store.saveSemaineType(semaine);
      this.toaster.showSuccess('Semaine type enregistrée.');
    } catch (error) {
      this.toaster.showError(`Semaine type non enregistrée : ${extractErrorDetail(error)}`);
    }
  }
}
