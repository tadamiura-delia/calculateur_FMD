import { Component } from '@angular/core';
import { Button } from '../ui/button';
import { FIELD } from '../ui/field';
import { Alert, Badge, Card } from '../ui/surface';

/**
 * Vitrine TEMPORAIRE des briques de `src/app/ui/` (route `/demo-ui`), le temps
 * de valider le rendu de la v2. Elle sera supprimée à l'étape de nettoyage.
 */
@Component({
  selector: 'app-ui-demo',
  imports: [Button, FIELD, Badge, Card, Alert],
  template: `
    <div class="mx-auto max-w-4xl space-y-10 px-8 py-10 font-sans text-foreground">
      <h1 class="text-3xl font-bold">Briques d'interface v2</h1>

      <section class="space-y-4" aria-labelledby="demo-boutons">
        <h2 id="demo-boutons" class="text-xl font-semibold">Boutons</h2>
        <div class="flex flex-wrap items-center gap-3">
          <button appButton type="button">Par défaut</button>
          <button appButton variant="secondary" type="button">Secondaire</button>
          <button appButton variant="outline" type="button">Contour</button>
          <button appButton variant="ghost" type="button">Discret</button>
          <button appButton variant="destructive" type="button">Supprimer</button>
          <button appButton variant="link" type="button">Lien</button>
          <button appButton type="button" disabled>Désactivé</button>
        </div>
        <div class="flex flex-wrap items-center gap-3">
          <button appButton size="sm" type="button">Petit</button>
          <button appButton size="lg" type="button">Grand</button>
          <button appButton variant="outline" size="icon" type="button" aria-label="Calendrier">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 11.25v7.5" />
            </svg>
          </button>
          <a appButton variant="outline" href="#demo-champs">Lien en bouton</a>
        </div>
      </section>

      <section class="space-y-4" aria-labelledby="demo-champs">
        <h2 id="demo-champs" class="text-xl font-semibold">Champs</h2>
        <div class="grid items-start gap-6 md:grid-cols-3">
          <div class="space-y-2">
            <label appLabel for="demo-texte">Libellé</label>
            <input appInput id="demo-texte" placeholder="Saisir un libellé" aria-describedby="demo-texte-aide" />
            <p appFieldHint id="demo-texte-aide">Texte d'aide sous le champ.</p>
          </div>
          <div class="space-y-2">
            <label appLabel for="demo-select">Moyen de transport</label>
            <select appInput id="demo-select">
              <option>Vélo</option>
              <option>Trottinette</option>
              <option>Autre</option>
            </select>
          </div>
          <div class="space-y-2">
            <label appLabel for="demo-erreur">Distance (km)</label>
            <input appInput id="demo-erreur" value="abc" aria-invalid="true" aria-describedby="demo-erreur-message" />
            <p appFieldError id="demo-erreur-message">Saisissez un nombre.</p>
          </div>
        </div>
      </section>

      <section class="space-y-4" aria-labelledby="demo-surfaces">
        <h2 id="demo-surfaces" class="text-xl font-semibold">Badges, carte, messages</h2>
        <div class="flex flex-wrap gap-3">
          <span appBadge>Par défaut</span>
          <span appBadge variant="secondary">Système</span>
          <span appBadge variant="outline">Contour</span>
        </div>
        <div appCard>
          <p class="text-lg font-semibold">Total : 42 km</p>
          <p class="text-muted-foreground">Prime correspondante : 12,60 €</p>
        </div>
        <div appAlert role="status">Message d'information.</div>
        <div appAlert variant="success" role="status">Configuration enregistrée.</div>
        <div appAlert variant="destructive" role="alert">Le serveur ne répond pas.</div>
      </section>
    </div>
  `,
})
export class UiDemo {}
