import { Directive } from '@angular/core';

/**
 * Conteneur d'un tableau : bordure arrondie et défilement horizontal sur
 * petit écran. Si le tableau ne contient aucun élément focalisable, ajouter
 * `tabindex="0"` pour que la zone reste défilable au clavier.
 */
@Directive({
  selector: '[appTableContainer]',
  host: {
    class:
      'block w-full overflow-x-auto rounded-md border border-border ' +
      'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
  },
})
export class TableContainer {}

/**
 * Tableau au style de la table shadcn de give-me-five. Le `<caption>` sert de
 * titre visible, en haut ; en-têtes et cellules sont stylés depuis le tableau
 * pour garder un HTML sémantique simple (`th scope`, `td`).
 */
@Directive({
  selector: 'table[appTable]',
  host: {
    class:
      'w-full border-collapse text-left text-sm text-foreground ' +
      '[&_caption]:caption-top [&_caption]:border-b [&_caption]:border-border [&_caption]:px-4 [&_caption]:py-3 ' +
      '[&_caption]:text-left [&_caption]:font-semibold ' +
      '[&_th]:h-10 [&_th]:bg-muted [&_th]:px-4 [&_th]:align-middle [&_th]:font-medium [&_th]:text-muted-foreground ' +
      '[&_td]:px-4 [&_td]:py-2 [&_td]:align-middle ' +
      '[&_tr]:border-b [&_tr]:border-border [&_tbody_tr:last-child]:border-0 [&_tbody_tr]:hover:bg-muted/50',
  },
})
export class Table {}

export const TABLE = [TableContainer, Table] as const;
