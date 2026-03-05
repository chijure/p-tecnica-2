import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-empty-state',
  standalone: true,
  template: `
    <div class="empty">
      <p class="title">{{ title }}</p>
      <p class="subtitle" *ngIf="subtitle">{{ subtitle }}</p>
      <ng-content></ng-content>
    </div>
  `,
  styles: [
    `
      .empty { text-align: center; padding: 2rem 1rem; color: var(--muted); border: 1px dashed var(--border); border-radius: 12px; background: var(--card); }
      .title { margin: 0; font-weight: 600; color: var(--text); }
      .subtitle { margin: 0.25rem 0 0; }
    `,
  ],
})
export class EmptyStateComponent {
  @Input() title = 'Sin datos';
  @Input() subtitle?: string;
}
