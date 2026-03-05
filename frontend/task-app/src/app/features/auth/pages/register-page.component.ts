import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { AppButtonComponent } from '../../../shared/ui/app-button.component';
import { InputErrorComponent } from '../../../shared/ui/input-error.component';

@Component({
  selector: 'app-register-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, AppButtonComponent, InputErrorComponent],
  template: `
    <section class="auth-card">
      <h1>Crear cuenta</h1>
      <form [formGroup]="form" (ngSubmit)="onSubmit()" novalidate>
        <label>Nombre</label>
        <input type="text" formControlName="name" placeholder="Tu nombre" />
        <app-input-error [message]="errorFor('name')"></app-input-error>

        <label>Email</label>
        <input type="email" formControlName="email" placeholder="you@example.com" />
        <app-input-error [message]="errorFor('email')"></app-input-error>

        <label>Contraseña</label>
        <input type="password" formControlName="password" placeholder="Mínimo 6 caracteres" />
        <app-input-error [message]="errorFor('password')"></app-input-error>

        <label>Confirmar contraseña</label>
      <input type="password" formControlName="password_confirmation" placeholder="Repite la contraseña" />
      <app-input-error [message]="errorFor('password_confirmation')"></app-input-error>

      <app-button type="submit" [disabled]="form.invalid || loading">Registrarme</app-button>
      <p class="helper">¿Ya tienes cuenta? <a routerLink="/login">Entrar</a></p>
      <p *ngIf="successMessage" class="notice success">{{ successMessage }}</p>
      <p *ngIf="errorMessage" class="api-error">{{ errorMessage }}</p>
    </form>
  </section>
`,
  styles: [
    `
      .auth-card { max-width: 480px; margin: 2rem auto; background: var(--card); padding: 2rem; border-radius: 16px; box-shadow: 0 10px 30px rgba(0,0,0,0.08); }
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
export class RegisterPageComponent {
  loading = false;
  errorMessage: string | null = null;
  successMessage: string | null = null;

  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);

  form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]],
    password_confirmation: ['', [Validators.required]],
  });

  errorFor(control: string): string | null {
    const c = this.form.get(control);
    if (c?.touched || c?.dirty) {
      if (c.hasError('required')) return 'Campo obligatorio';
      if (c.hasError('email')) return 'Email inválido';
      if (c.hasError('minlength')) return 'Mínimo 8 caracteres';
      if (control === 'password_confirmation' && c.value !== this.form.get('password')?.value) {
        return 'Las contraseñas no coinciden';
      }
    }
    return null;
  }

  onSubmit() {
    if (this.form.invalid || this.passwordsDontMatch()) return;
    this.loading = true;
    this.errorMessage = null;
    this.successMessage = null;
    this.auth.register(this.form.getRawValue()).subscribe({
      next: () => {
        this.successMessage = 'Registro exitoso. Redirigiendo a tus tareas...';
        this.router.navigateByUrl('/tasks');
      },
      error: (err) => {
        this.errorMessage = err?.error?.message || 'No se pudo registrar';
        this.loading = false;
      },
      complete: () => (this.loading = false),
    });
  }

  private passwordsDontMatch() {
    const { password, password_confirmation } = this.form.getRawValue();
    return password !== password_confirmation;
  }
}
