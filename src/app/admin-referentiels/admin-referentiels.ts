import { Component } from '@angular/core';
import { ReferentielEditor } from '../referentiel-editor/referentiel-editor';

/** Administration des référentiels (lieux de travail, moyens de transport). */
@Component({
  selector: 'app-admin-referentiels',
  imports: [ReferentielEditor],
  template: `
    <div class="fr-container fr-my-4w">
      <h1>Administration des référentiels</h1>
      <p>
        Les lieux de travail et les moyens de transport sont proposés à tous les utilisateurs, dans
        leur configuration et leur calendrier.
      </p>

      <app-referentiel-editor type="lieux" />
      <app-referentiel-editor type="transports" />
    </div>
  `,
})
export class AdminReferentiels {}
