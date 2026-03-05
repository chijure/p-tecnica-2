import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { TaskService } from '../../../core/services/task.service';
import { Task } from '../../../core/models/task.model';
import { TaskCardComponent } from '../components/task-card.component';
import { AppButtonComponent } from '../../../shared/ui/app-button.component';
import { PageLoaderComponent } from '../../../shared/ui/page-loader.component';
import { EmptyStateComponent } from '../../../shared/ui/empty-state.component';
import { ConfirmDialogComponent } from '../../../shared/ui/confirm-dialog.component';

@Component({
  selector: 'app-tasks-page',
  standalone: true,
  imports: [CommonModule, RouterLink, TaskCardComponent, AppButtonComponent, PageLoaderComponent, EmptyStateComponent, ConfirmDialogComponent],
  template: `
    <section class="page">
      <div class="header">
        <div>
          <h1>Tus tareas</h1>
          <p class="muted">Gestiona y completa tus pendientes</p>
        </div>
        <app-button routerLink="/tasks/new">Nueva tarea</app-button>
      </div>

      @if (loading) {
      <app-page-loader *ngIf="loading"></app-page-loader>
      } @else if (!loading && tasks.length > 0) {}
      <div class="grid">
        @for (task of tasks; track $index) {
                  <app-task-card
          [task]="task"
          (toggleCompleted)="onToggle(task)"
          (delete)="onAskDelete(task)"></app-task-card>
        }
      </div>

      @if (!loading && !tasks.length) {
      <app-empty-state title="No tienes tareas" subtitle="Crea tu primera tarea">
        <app-button routerLink="/tasks/new" variant="secondary">Crear tarea</app-button>
      </app-empty-state>
      }

      <app-confirm-dialog
        [open]="confirmOpen"
        title="Eliminar tarea"
        message="Esta acción no se puede deshacer"
        (confirm)="confirmDelete()"
        (cancel)="confirmOpen=false">
      </app-confirm-dialog>
    </section>
  `,
  styles: [
    `
      .page { max-width: 960px; margin: 0 auto; display: flex; flex-direction: column; gap: 1rem; }
      .header { display: flex; align-items: center; justify-content: space-between; gap: 1rem; flex-wrap: wrap; }
      .muted { color: var(--muted); margin: 0.25rem 0 0; }
      .grid { display: flex; flex-direction: column; gap: 0.75rem; }
    `,
  ],
})
export class TasksPageComponent implements OnInit {
  tasks: Task[] = [];
  loading = false;
  confirmOpen = false;
  taskToDelete: Task | null = null;

  constructor(private taskService: TaskService) { }

  ngOnInit() {
    this.fetchTasks();
  }

  fetchTasks() {
    this.loading = true;
    this.taskService.getTasks().subscribe({
      next: (res) => (this.tasks = res.data),
      error: () => (this.tasks = []),
      complete: () => (this.loading = false),
    });
  }

  onToggle(task: Task) {
    const optimistic = { ...task, completed: !task.completed };
    this.replaceTask(optimistic);

    const request$ = task.is_completed
      ? this.taskService.updateTask(task.id, { is_completed: false })
      : this.taskService.completeTask(task.id);

    request$.subscribe({
      next: (res: any) => {
        const updated = res?.data ?? optimistic;
        this.replaceTask(updated);
      },
      error: () => {
        // revert if failed
        this.replaceTask(task);
      },
    });
  }

  onAskDelete(task: Task) {
    this.taskToDelete = task;
    this.confirmOpen = true;
  }

  confirmDelete() {
    if (!this.taskToDelete) return;
    this.taskService.deleteTask(this.taskToDelete.id).subscribe({
      next: () => (this.tasks = this.tasks.filter((t) => t.id !== this.taskToDelete!.id)),
      complete: () => {
        this.confirmOpen = false;
        this.taskToDelete = null;
      },
    });
  }

  private replaceTask(updated: Task) {
    this.tasks = this.tasks.map((t) => (t.id === updated.id ? updated : t));
  }
}
