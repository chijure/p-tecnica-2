import { Component, Input } from '@angular/core';
import { NgClass } from '@angular/common';

@Component({
  selector: 'app-button',
  standalone: true,
  imports: [NgClass],
  template: `
    <button [type]="type" [disabled]="disabled" [ngClass]="['btn', variant]">
      <ng-content></ng-content>
    </button>
  `,
  styles: [
    `
      .btn { border: none; border-radius: 8px; padding: 0.75rem 1rem; font-weight: 600; cursor: pointer; transition: all 0.2s ease; }
      .btn:disabled { opacity: 0.6; cursor: not-allowed; }
      .primary { background: var(--primary); color: #fff; }
      .secondary { background: var(--card); color: var(--text); border: 1px solid var(--border); }
      .ghost { background: transparent; color: var(--text); }
      .btn:hover:not(:disabled) { transform: translateY(-1px); box-shadow: 0 6px 20px rgba(0,0,0,0.08); }
    `,
  ],
})
export class AppButtonComponent {
  @Input() variant: 'primary' | 'secondary' | 'ghost' = 'primary';
  @Input() type: 'button' | 'submit' | 'reset' = 'button';
  @Input() disabled = false;
}
