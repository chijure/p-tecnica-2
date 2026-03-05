import { Component } from '@angular/core';

@Component({
  selector: 'app-page-loader',
  standalone: true,
  template: `<div class="loader"></div>`,
  styles: [
    `
      .loader {
        width: 48px;
        height: 48px;
        border-radius: 50%;
        border: 4px solid var(--border);
        border-top-color: var(--primary);
        animation: spin 1s linear infinite;
        margin: 2rem auto;
      }
      @keyframes spin { to { transform: rotate(360deg); } }
    `,
  ],
})
export class PageLoaderComponent {}
