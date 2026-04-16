import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    redirectTo: '/login',
    pathMatch: 'full'
  },
  {
    path: 'login',
    loadComponent: () => import('./features/auth/login/login.component').then(m => m.LoginComponent)
  },
  {
    path: 'dashboard',
    loadComponent: () => import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent),
    canActivate: [authGuard]
  },
  {
    path: 'absences',
    loadComponent: () => import('./features/absences/absence-list/absence-list.component').then(m => m.AbsenceListComponent),
    canActivate: [authGuard]
  },
  {
    path: 'absences/create',
    loadComponent: () => import('./features/absences/absence-create/absence-create.component').then(m => m.AbsenceCreateComponent),
    canActivate: [authGuard]
  },
  {
    path: 'clockings',
    loadComponent: () => import('./features/clockings/clocking-list/clocking-list.component').then(m => m.ClockingListComponent),
    canActivate: [authGuard]
  }
];
