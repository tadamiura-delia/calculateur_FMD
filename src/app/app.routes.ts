import { Routes } from '@angular/router';
import { adminGuard } from './shared/admin-guard';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./homepage/homepage').then((m) => m.Homepage),
  },

  {
    path: 'configuration',
    loadComponent: () => import('./configuration/configuration').then((m) => m.Configuration),
  },
  {
    path: 'admin/referentiels',
    canActivate: [adminGuard],
    loadComponent: () =>
      import('./admin-referentiels/admin-referentiels').then((m) => m.AdminReferentiels),
  },
  {
    path: '**',
    redirectTo: '',
  }
];
