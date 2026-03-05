import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { AppButtonComponent } from '../../../shared/ui/app-button.component';
import { InputErrorComponent } from '../../../shared/ui/input-error.component';

@Component({
  selector: 'app-login-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, AppButtonComponent, InputErrorComponent],
  template: `
    <section class="auth-card">
      <h1>Iniciar sesión</h1>

      <form [formGroup]="form" (ngSubmit)="onSubmit()" novalidate>
        <label>Email</label>
        <input type="email" formControlName="email" placeholder="you@example.com" />
        <app-input-error [message]="errorFor('email')"></app-input-error>

        <label>Contraseña</label>
        <input type="password" formControlName="password" placeholder="••••••••" />
        <app-input-error [message]="errorFor('password')"></app-input-error>
        <app-button type="submit" [disabled]="form.invalid || loading">Entrar</app-button>
        
        <p class="helper">¿Sin cuenta? <a routerLink="/register">Crear cuenta</a></p>
        <p *ngIf="successMessage" class="notice success">{{ successMessage }}</p>
        <p *ngIf="errorMessage" class="api-error">{{ errorMessage }}</p>
      </form>
    </section>
  `,
  styles: [
    `
      .auth-card { max-width: 420px; margin: 2rem auto; background: var(--card); padding: 2rem; border-radius: 16px; box-shadow: 0 10px 30px rgba(0,0,0,0.08); }
      h1 { margin: 0 0 1.25rem; }
      label { display: block; margin: 1rem 0 0.35rem; font-weight: 600; }
      input { width: 100%; padding: 0.75rem 0.85rem; border-radius: 10px; border: 1px solid var(--border); background: #fff; }
      input:focus { outline: 2px solid rgba(45, 118, 255, 0.2); border-color: var(--primary); }
      .helper { color: var(--muted); margin-top: 1rem; }
      .helper a { color: var(--primary); font-weight: 600; }
      .notice { margin-top: 0.75rem; padding: 0.75rem; border-radius: 10px; font-weight: 600; }
      .success { background: #e6f4ff; color: #1d4ed8; border: 1px solid #bfdbfe; }
      .api-error { color: #e03131; margin-top: 0.75rem; }
    `,
  ],
})
export class LoginPageComponent {
  loading = false;
  errorMessage: string | null = null;
  successMessage: string | null = null;

  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);

  form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]],
  });

  errorFor(control: string): string | null {
    const c = this.form.get(control);
    if (c?.touched || c?.dirty) {
      if (c.hasError('required')) return 'Campo obligatorio';
      if (c.hasError('email')) return 'Email inválido';
    }
    return null;
  }

  onSubmit() {
    if (this.form.invalid) return;
    this.loading = true;
    this.errorMessage = null;
    this.successMessage = null;
    this.auth.login(this.form.getRawValue()).subscribe({
      next: () => {
        this.successMessage = 'Inicio de sesión correcto. Redirigiendo...';
        this.router.navigateByUrl('/tasks');
      },
      error: (err) => {
        this.errorMessage = err?.error?.message || 'Credenciales inválidas';
        this.loading = false;
      },
      complete: () => (this.loading = false),
    });
  }
}
