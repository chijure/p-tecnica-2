import { Component, EventEmitter, Input, Output, OnChanges, SimpleChanges, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Task } from '../../../core/models/task.model';
import { AppButtonComponent } from '../../../shared/ui/app-button.component';
import { InputErrorComponent } from '../../../shared/ui/input-error.component';

@Component({
  selector: 'app-task-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, AppButtonComponent, InputErrorComponent],
  template: `
    <form [formGroup]="form" (ngSubmit)="submit()" novalidate>
      <label>Título</label>
      <input type="text" formControlName="title" placeholder="Ej. Comprar comida" />
      <app-input-error [message]="errorFor('title')"></app-input-error>

      <label>Descripción <span class="muted">(opcional)</span></label>
      <textarea rows="3" formControlName="description" placeholder="Detalles breves"></textarea>

      <label class="checkbox" *ngIf="showCompleted">
        <input type="checkbox" formControlName="completed" /> Marcar como completada
      </label>

      <app-button type="submit" [disabled]="form.invalid || loading">{{ submitLabel }}</app-button>
    </form>
  `,
  styles: [
    `
      form { display: flex; flex-direction: column; gap: 0.75rem; background: var(--card); padding: 1.25rem; border-radius: 12px; box-shadow: 0 8px 24px rgba(0,0,0,0.06); }
      label { font-weight: 600; }
      .muted { color: var(--muted); font-weight: 400; }
      input, textarea { width: 100%; padding: 0.75rem 0.85rem; border-radius: 10px; border: 1px solid var(--border); background: #fff; }
      textarea { resize: vertical; }
      input:focus, textarea:focus { outline: 2px solid rgba(45, 118, 255, 0.2); border-color: var(--primary); }
      .checkbox { display: flex; align-items: center; gap: 0.5rem; font-weight: 600; }
    `,
  ],
})
export class TaskFormComponent implements OnChanges {
  @Input() task: Task | null = null;
  @Input() loading = false;
  @Input() showCompleted = false;
  @Input() submitLabel = 'Guardar';

  @Output() formSubmit = new EventEmitter<{ title: string; description?: string; completed?: boolean }>();

  private fb = inject(FormBuilder);

  form = this.fb.nonNullable.group({
    title: ['', [Validators.required, Validators.minLength(2)]],
    description: [''],
    completed: [false],
  });

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['task']?.currentValue) {
      const t = changes['task'].currentValue as Task;
      this.form.patchValue({
        title: t.title,
        description: t.description ?? '',
        completed: t.completed,
      });
    }
  }

  errorFor(control: string): string | null {
    const c = this.form.get(control);
    if (c?.touched || c?.dirty) {
      if (c.hasError('required')) return 'Campo obligatorio';
      if (c.hasError('minlength')) return 'Mínimo 2 caracteres';
    }
    return null;
  }

  submit() {
    if (this.form.invalid) return;
    this.formSubmit.emit(this.form.getRawValue());
  }
}
