import { Component, Input } from '@angular/core';
import { NgIf } from '@angular/common';

@Component({
  selector: 'app-input-error',
  standalone: true,
  imports: [NgIf],
  template: `<p *ngIf="message" class="error">{{ message }}</p>`,
  styles: [
    `
      .error { color: #e03131; font-size: 0.85rem; margin: 0.25rem 0 0; }
    `,
  ],
})
export class InputErrorComponent {
  @Input() message: string | null = null;
}
