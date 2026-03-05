import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { TaskService } from '../../../core/services/task.service';
import { TaskFormComponent } from '../components/task-form.component';

@Component({
  selector: 'app-task-new-page',
  standalone: true,
  imports: [CommonModule, TaskFormComponent],
  template: `
    <section class="page">
      <h1>Nueva tarea</h1>
      <app-task-form [submitLabel]="'Crear'" [loading]="loading" (formSubmit)="create($event)"></app-task-form>
    </section>
  `,
  styles: [
    `
      .page { max-width: 720px; margin: 0 auto; }
    `,
  ],
})
export class TaskNewPageComponent {
  loading = false;

  constructor(private taskService: TaskService, private router: Router) {}

  create(payload: { title: string; description?: string }) {
    this.loading = true;
    this.taskService.createTask(payload).subscribe({
      next: () => this.router.navigateByUrl('/tasks'),
      error: () => (this.loading = false),
    });
  }
}
