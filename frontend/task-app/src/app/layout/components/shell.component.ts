import { Component, computed, inject } from '@angular/core';
import { RouterOutlet, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink],
  template: `
    <div class="app-shell">
      <header class="app-header">
        <div class="brand" routerLink="/tasks">Tasker</div>
        <nav *ngIf="isAuthenticated()" class="nav">
          <span class="user">{{ userName() }}</span>
          <button type="button" class="link" (click)="logout()">Salir</button>
        </nav>
      </header>
      <main class="app-main">
        <router-outlet></router-outlet>
      </main>
    </div>
  `,
  styles: [
    `
      .app-shell { min-height: 100vh; background: var(--bg); color: var(--text); }
      .app-header { height: 64px; display: flex; align-items: center; justify-content: space-between; padding: 0 1.5rem; background: var(--card); box-shadow: 0 1px 3px rgba(0,0,0,.08); position: sticky; top: 0; z-index: 10; }
      .brand { font-weight: 700; letter-spacing: .3px; cursor: pointer; }
      .nav { display: flex; align-items: center; gap: 1rem; }
      .link { background: none; border: none; color: var(--primary); cursor: pointer; font-weight: 600; }
      .user { font-size: 0.95rem; color: var(--muted); }
      .app-main { padding: 1.5rem; }
    `,
  ],
})
export class ShellComponent {
  private auth = inject(AuthService);

  readonly isAuthenticated = computed(() => !!this.auth.currentUser());
  readonly userName = computed(() => this.auth.currentUser()?.name ?? '');

  logout() {
    this.auth.logout();
  }
}
