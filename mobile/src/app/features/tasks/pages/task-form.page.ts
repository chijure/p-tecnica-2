import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { IonBackButton, IonButton, IonButtons, IonContent, IonHeader, IonInput, IonItem, IonLabel, IonList, IonTextarea, IonTitle, IonToolbar, IonToggle, IonText } from '@ionic/angular/standalone';
import { TaskService } from '../services/task.service';
import { TaskLocalRepository } from '../../../database/sqlite/task-local.repository';

@Component({
  standalone: true,
  selector: 'app-task-form',
  templateUrl: './task-form.page.html',
  styleUrls: ['./task-form.page.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    IonHeader,
    IonToolbar,
    IonButtons,
    IonBackButton,
    IonTitle,
    IonContent,
    IonList,
    IonItem,
    IonLabel,
    IonInput,
    IonTextarea,
    IonButton,
    IonToggle,
    IonText,
    ReactiveFormsModule
  ]
})
export class TaskFormPage implements OnInit {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private taskService = inject(TaskService);
  private localRepo = inject(TaskLocalRepository);

  loading = false;
  error: string | null = null;
  isEdit = false;
  localId?: number;

  form = this.fb.group({
    title: ['', Validators.required],
    description: [''],
    isCompleted: [false]
  });

  async ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEdit = true;
      this.localId = Number(id);
      const task = await this.localRepo.getByLocalId(this.localId);
      if (task) {
        this.form.patchValue({
          title: task.title,
          description: task.description,
          isCompleted: task.isCompleted
        });
      }
    }
  }

  async save() {
    console.log('Guardando tarea...', this.form.value);
    if (this.form.invalid) return;
    this.loading = true;
    this.error = null;

    try {
      if (this.isEdit && this.localId) {
        await this.taskService.update(this.localId, this.form.value as any);
      } else {
        await this.taskService.create({
          title: this.form.value.title!,
          description: this.form.value.description ?? undefined
        });
      }
      console.log('Tarea guardada localmente');
      await this.router.navigateByUrl('/tasks');
    } catch (err) {
      console.error('Error guardando la tarea', err);
      this.error = 'No pudimos guardar la tarea';
    } finally {
      this.loading = false;
    }
  }
}
