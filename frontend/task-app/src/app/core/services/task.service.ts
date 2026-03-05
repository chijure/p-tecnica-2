import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from '../../../environments/environment';
import { Task, CreateTaskRequest, UpdateTaskRequest } from '../models/task.model';
import { ApiResponse } from '../models/api-response.model';
import { map } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class TaskService {
  private readonly http = inject(HttpClient);

  getTasks() {
    return this.http
      .get<{ data: any[] }>(`${environment.apiBaseUrl}/tasks`)
      .pipe(map((res) => ({ data: res.data.map((t) => this.mapTask(t)) })));
  }

  getTaskById(id: number) {
    return this.http
      .get<{ data: any }>(`${environment.apiBaseUrl}/tasks/${id}`)
      .pipe(map((res) => ({ data: this.mapTask(res.data) })));
  }

  createTask(payload: CreateTaskRequest) {
    return this.http
      .post<{ data: any }>(`${environment.apiBaseUrl}/tasks`, payload)
      .pipe(map((res) => ({ data: this.mapTask(res.data) })));
  }

  updateTask(id: number, payload: UpdateTaskRequest) {
    const body = { ...payload, is_completed: payload.is_completed ?? payload['is_completed'] };
    return this.http
      .put<{ data: any }>(`${environment.apiBaseUrl}/tasks/${id}`, body)
      .pipe(map((res) => ({ data: this.mapTask(res.data) })));
  }

  completeTask(id: number) {
    return this.http
      .patch<{ data: any }>(`${environment.apiBaseUrl}/tasks/${id}/complete`, {})
      .pipe(map((res) => ({ data: this.mapTask(res.data) })));
  }

  deleteTask(id: number) {
    return this.http.delete<ApiResponse<null>>(`${environment.apiBaseUrl}/tasks/${id}`);
  }

  private mapTask(raw: any): Task {
    return {
      id: raw.id,
      title: raw.title,
      description: raw.description,
      completed: raw.completed ?? raw.is_completed ?? false,
      is_completed: raw.is_completed,
      created_at: raw.created_at,
      updated_at: raw.updated_at,
    };
  }
}
