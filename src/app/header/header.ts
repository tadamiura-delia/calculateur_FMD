import { NgOptimizedImage } from '@angular/common';
import { Component, inject } from '@angular/core';
import { Menu, MenuItem, MenuTrigger } from '@angular/aria/menu';
import { Router, RouterLink } from '@angular/router';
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
  imports: [NgOptimizedImage, RouterLink, Menu, MenuItem, MenuTrigger],
  templateUrl: './header.html',
})
export class Header {
  protected readonly utilisateur = inject(UtilisateurConnecte);
  private readonly router = inject(Router);

  readonly title = 'Calculateur de déclaration Forfait Mobilité Durable';

  protected readonly initiales = getInitiales(this.utilisateur.nom);

  protected onAction(action: ActionMenu | undefined): void {
    switch (action) {
      case 'configuration':
        void this.router.navigateByUrl('/configuration');
        break;
      case 'administration':
        void this.router.navigateByUrl('/admin/referentiels');
        break;
      case 'deconnexion':
        void this.utilisateur.logout();
        break;
    }
  }
}
