import { Component } from '@angular/core';
import { ReferentielEditor } from '../referentiel-editor/referentiel-editor';

/** Administration des référentiels (lieux de travail, moyens de transport). */
@Component({
  selector: 'app-admin-referentiels',
  imports: [ReferentielEditor],
  template: `
    <div class="mx-auto flex max-w-7xl flex-col gap-12 px-4 py-8 font-sans text-foreground sm:px-8">
      <div class="space-y-2">
        <h1 class="m-0 text-3xl font-bold">Administration des référentiels</h1>
        <p class="m-0 text-muted-foreground">
          Les lieux de travail et les moyens de transport sont proposés à tous les utilisateurs,
          dans leur configuration et leur calendrier.
        </p>
      </div>

      <app-referentiel-editor type="lieux" />
      <app-referentiel-editor type="transports" />
    </div>
  `,
})
export class AdminReferentiels {}
