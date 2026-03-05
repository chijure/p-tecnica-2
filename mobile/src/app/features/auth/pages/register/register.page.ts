import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { IonButton, IonContent, IonHeader, IonInput, IonItem, IonLabel, IonList, IonNote, IonTitle, IonToolbar, IonText } from '@ionic/angular/standalone';
import { AuthService } from '../../services/auth.service';

@Component({
  standalone: true,
  selector: 'app-register',
  templateUrl: './register.page.html',
  styleUrls: ['./register.page.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonList,
    IonItem,
    IonLabel,
    IonInput,
    IonButton,
    IonNote,
    IonText,
    RouterLink,
    ReactiveFormsModule
  ]
})
export class RegisterPage {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);

  loading = false;
  error: string | null = null;

  form = this.fb.group({
    name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    password_confirmation: ['', [Validators.required]]
  });

  get passwordMismatch(): boolean {
    const { password, password_confirmation } = this.form.value;
    return !!password && !!password_confirmation && password !== password_confirmation;
  }

  submit() {
    if (this.form.invalid || this.passwordMismatch) return;
    this.loading = true;
    this.error = null;
    this.auth
      .register(this.form.value as any)
      .subscribe({
        next: () => {
          this.loading = false;
          this.router.navigateByUrl('/tasks');
        },
        error: () => {
          this.loading = false;
          this.error = 'No pudimos crear la cuenta.';
        }
      });
  }
}
