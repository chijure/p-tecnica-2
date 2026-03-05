import { Routes } from '@angular/router';
import { AuthGuard } from './core/guards/auth.guard';
import { GuestGuard } from './core/guards/guest.guard';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'tasks'
  },
  {
    path: 'login',
    canActivate: [GuestGuard],
    loadComponent: () => import('./features/auth/pages/login/login.page').then(m => m.LoginPage)
  },
  {
    path: 'register',
    canActivate: [GuestGuard],
    loadComponent: () => import('./features/auth/pages/register/register.page').then(m => m.RegisterPage)
  },
  {
    path: 'tasks',
    canActivate: [AuthGuard],
    loadComponent: () => import('./features/tasks/pages/tasks.page').then(m => m.TasksPage)
  },
  {
    path: 'tasks/new',
    canActivate: [AuthGuard],
    loadComponent: () => import('./features/tasks/pages/task-form.page').then(m => m.TaskFormPage)
  },
  {
    path: 'tasks/:id/edit',
    canActivate: [AuthGuard],
    loadComponent: () => import('./features/tasks/pages/task-form.page').then(m => m.TaskFormPage)
  },
  {
    path: '**',
    redirectTo: 'tasks'
  }
];
