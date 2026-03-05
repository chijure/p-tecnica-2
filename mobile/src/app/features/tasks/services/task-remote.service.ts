import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { ApiResponse } from '../../../core/models/api-response.model';
import { CreateTaskRequest, TaskDto, UpdateTaskRequest } from '../../../core/models/task.model';

@Injectable({ providedIn: 'root' })
export class TaskRemoteService {
  private readonly api = environment.apiBaseUrl;

  constructor(private http: HttpClient) {}

  getTasks(): Observable<TaskDto[]> {
    return this.http.get<ApiResponse<TaskDto[]>>(`${this.api}/tasks`).pipe(map(res => res.data ?? res as any));
  }

  createTask(body: CreateTaskRequest): Observable<TaskDto> {
    return this.http.post<ApiResponse<TaskDto>>(`${this.api}/tasks`, body).pipe(map(res => res.data ?? res as any));
  }

  updateTask(id: number, body: UpdateTaskRequest): Observable<TaskDto> {
    return this.http.put<ApiResponse<TaskDto>>(`${this.api}/tasks/${id}`, body).pipe(map(res => res.data ?? res as any));
  }

  completeTask(id: number): Observable<TaskDto> {
    return this.http.patch<ApiResponse<TaskDto>>(`${this.api}/tasks/${id}/complete`, {}).pipe(map(res => res.data ?? res as any));
  }

  deleteTask(id: number): Observable<void> {
    return this.http.delete<void>(`${this.api}/tasks/${id}`);
  }
}
