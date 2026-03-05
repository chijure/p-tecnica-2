import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="not-found">
      <h1>404</h1>
      <p>Página no encontrada.</p>
      <a routerLink="/tasks">Ir a tareas</a>
    </div>
  `,
  styles: [
    `
      .not-found { text-align: center; padding: 3rem 1rem; }
      h1 { font-size: 4rem; margin: 0; color: var(--primary); }
      p { color: var(--muted); margin: 0.5rem 0 1rem; }
      a { color: var(--primary); font-weight: 600; }
    `,
  ],
})
export class NotFoundComponent {}
