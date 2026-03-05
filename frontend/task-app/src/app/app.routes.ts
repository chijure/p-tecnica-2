import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { guestGuard } from './core/guards/guest.guard';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'tasks' },
  {
    path: 'login',
    canMatch: [guestGuard],
    loadComponent: () => import('./features/auth/pages/login-page.component').then((m) => m.LoginPageComponent),
  },
  {
    path: 'register',
    canMatch: [guestGuard],
    loadComponent: () => import('./features/auth/pages/register-page.component').then((m) => m.RegisterPageComponent),
  },
  {
    path: 'tasks',
    canMatch: [authGuard],
    loadComponent: () => import('./features/tasks/pages/tasks-page.component').then((m) => m.TasksPageComponent),
  },
  {
    path: 'tasks/new',
    canMatch: [authGuard],
    loadComponent: () => import('./features/tasks/pages/task-new-page.component').then((m) => m.TaskNewPageComponent),
  },
  {
    path: 'tasks/:id/edit',
    canMatch: [authGuard],
    loadComponent: () => import('./features/tasks/pages/task-edit-page.component').then((m) => m.TaskEditPageComponent),
  },
  {
    path: '**',
    loadComponent: () => import('./shared/components/not-found.component').then((m) => m.NotFoundComponent),
  },
];
