import { NgOptimizedImage } from '@angular/common';
import { Component, inject } from '@angular/core';
import { Menu, MenuItem, MenuTrigger } from '@angular/aria/menu';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { UtilisateurConnecte } from '../shared/utilisateur-connecte';

/** Entrées du menu de l'avatar. */
type ActionMenu = 'configuration' | 'administration' | 'deconnexion';

/** Initiales affichées dans l'avatar : `jean.dupont` → `JD`, `alice` → `A`. */
export function getInitiales(nom: string): string {
  return nom
    .split(/[\s._-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((mot) => mot.charAt(0).toUpperCase())
    .join('');
}

/**
 * En-tête de l'application, sur le modèle de give-me-five : logo et nom à
 * gauche, avatar à droite ouvrant le menu de l'utilisateur.
 *
 * Le menu (`@angular/aria`) gère rôles ARIA, navigation au clavier (flèches,
 * Échap, saisie rapide) et retour du focus sur le déclencheur.
 */
@Component({
  selector: 'app-header',
  imports: [NgOptimizedImage, RouterLink, RouterLinkActive, Menu, MenuItem, MenuTrigger],
  templateUrl: './header.html',
})
export class Header {
  protected readonly utilisateur = inject(UtilisateurConnecte);
  private readonly router = inject(Router);

  readonly title = 'Calculateur de déclaration Forfait Mobilité Durable';

  protected readonly initiales = getInitiales(this.utilisateur.nom);

  /**
   * Vrai quand la sélection en cours vient d'un clic sur un lien du menu.
   * Le `routerLink` (ou le navigateur, pour un Ctrl+clic) s'en charge déjà :
   * `onAction` ne doit pas naviguer une seconde fois.
   */
  private clicLien = false;

  /**
   * Appelé au clic sur un lien, avant que le menu ne signale la sélection
   * (le clic remonte du lien vers le menu).
   */
  protected markClicLien(): void {
    this.clicLien = true;
  }

  protected onAction(action: ActionMenu | undefined): void {
    // Au clavier, le menu bloque l'activation native du lien (`preventDefault`
    // sur Entrée et Espace) : c'est alors à nous de naviguer.
    const auClavier = !this.clicLien;
    this.clicLien = false;
    switch (action) {
      case 'configuration':
        if (auClavier) {
          void this.router.navigateByUrl('/configuration');
        }
        break;
      case 'administration':
        if (auClavier) {
          void this.router.navigateByUrl('/admin/referentiels');
        }
        break;
      case 'deconnexion':
        void this.utilisateur.logout();
        break;
    }
  }
}
