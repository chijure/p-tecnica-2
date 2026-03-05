import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Task } from '../../../core/models/task.model';
import { AppButtonComponent } from '../../../shared/ui/app-button.component';

@Component({
  selector: 'app-task-card',
  standalone: true,
  imports: [CommonModule, RouterLink, AppButtonComponent],
  template: `
    <article class="card" [class.done]="task.completed">
      <div class="content">
        <div class="title-row">
          <div class="status" [class.completed]="task.completed"></div>
          <div>
            <h3>{{ task.title }}</h3>
            <p *ngIf="task.description">{{ task.description }}</p>
          </div>
        </div>
      </div>
      <div class="actions">
        <app-button variant="secondary" [routerLink]="['/tasks', task.id, 'edit']">Editar</app-button>
        <app-button variant="ghost" (click)="toggleCompleted.emit(task)">{{ task.completed ? 'Reabrir' : 'Completar' }}</app-button>
        <app-button variant="ghost" (click)="delete.emit(task)" class="danger">Eliminar</app-button>
      </div>
    </article>
  `,
  styles: [
    `
      .card { background: var(--card); border: 1px solid var(--border); border-radius: 14px; padding: 1rem; display: flex; justify-content: space-between; gap: 1rem; }
      .card.done { opacity: 0.7; }
      .title-row { display: flex; gap: 0.75rem; align-items: flex-start; }
      .status { width: 12px; height: 12px; border-radius: 999px; background: var(--border); margin-top: 0.35rem; }
      .status.completed { background: var(--primary); }
      h3 { margin: 0; }
      p { margin: 0.25rem 0 0; color: var(--muted); }
      .actions { display: flex; gap: 0.5rem; align-items: center; }
      .danger { color: #e03131; }
    `,
  ],
})
export class TaskCardComponent {
  @Input() task!: Task;
  @Output() toggleCompleted = new EventEmitter<Task>();
  @Output() delete = new EventEmitter<Task>();
}
