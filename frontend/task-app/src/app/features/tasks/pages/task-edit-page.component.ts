import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { switchMap } from 'rxjs/operators';
import { TaskService } from '../../../core/services/task.service';
import { Task } from '../../../core/models/task.model';
import { TaskFormComponent } from '../components/task-form.component';
import { PageLoaderComponent } from '../../../shared/ui/page-loader.component';

@Component({
  selector: 'app-task-edit-page',
  standalone: true,
  imports: [CommonModule, TaskFormComponent, PageLoaderComponent],
  template: `
    <section class="page">
      <h1>Editar tarea</h1>
      <app-page-loader *ngIf="loading"></app-page-loader>
      <app-task-form
        *ngIf="task"
        [task]="task"
        [showCompleted]="true"
        [submitLabel]="'Actualizar'"
        [loading]="saving"
        (formSubmit)="update($event)"></app-task-form>
    </section>
  `,
  styles: [
    `
      .page { max-width: 720px; margin: 0 auto; }
    `,
  ],
})
export class TaskEditPageComponent implements OnInit {
  task: Task | null = null;
  loading = true;
  saving = false;

  constructor(private route: ActivatedRoute, private taskService: TaskService, private router: Router) {}

  ngOnInit(): void {
    this.route.paramMap
      .pipe(
        switchMap((params) => {
          const id = Number(params.get('id'));
          return this.taskService.getTaskById(id);
        })
      )
      .subscribe({
        next: (res) => {
          this.task = res.data;
          this.loading = false;
        },
        error: () => (this.loading = false),
      });
  }

  update(payload: { title: string; description?: string; completed?: boolean }) {
    if (!this.task) return;
    this.saving = true;
    this.taskService.updateTask(this.task.id, payload).subscribe({
      next: () => this.router.navigateByUrl('/tasks'),
      error: () => (this.saving = false),
    });
  }
}
