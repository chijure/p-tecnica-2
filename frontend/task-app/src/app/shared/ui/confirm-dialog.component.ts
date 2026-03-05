import { Component, EventEmitter, Input, Output } from '@angular/core';
import { NgIf } from '@angular/common';
import { AppButtonComponent } from './app-button.component';

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  imports: [NgIf, AppButtonComponent],
  template: `
    <div class="backdrop" *ngIf="open">
      <div class="dialog">
        <h3>{{ title }}</h3>
        <p>{{ message }}</p>
        <div class="actions">
          <app-button variant="secondary" (click)="cancel.emit()">Cancelar</app-button>
          <app-button variant="primary" (click)="confirm.emit()">Confirmar</app-button>
        </div>
      </div>
    </div>
  `,
  styles: [
    `
      .backdrop { position: fixed; inset: 0; background: rgba(0,0,0,0.45); display: grid; place-items: center; z-index: 50; }
      .dialog { background: #fff; padding: 1.5rem; border-radius: 12px; box-shadow: 0 12px 30px rgba(0,0,0,0.16); max-width: 360px; width: 100%; }
      h3 { margin: 0 0 0.5rem; }
      p { margin: 0 0 1rem; color: var(--muted); }
      .actions { display: flex; justify-content: flex-end; gap: 0.5rem; }
    `,
  ],
})
export class ConfirmDialogComponent {
  @Input() open = false;
  @Input() title = 'Confirmar';
  @Input() message = '¿Deseas continuar?';

  @Output() confirm = new EventEmitter<void>();
  @Output() cancel = new EventEmitter<void>();
}
