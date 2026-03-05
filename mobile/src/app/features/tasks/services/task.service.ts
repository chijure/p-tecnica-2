import { Injectable } from '@angular/core';
import { NetworkService } from '../../../core/services/network.service';
import { LocalTask, TaskDto, CreateTaskRequest, UpdateTaskRequest } from '../../../core/models/task.model';
import { TaskLocalRepository } from '../../../database/sqlite/task-local.repository';
import { TaskRemoteService } from './task-remote.service';
import { firstValueFrom } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class TaskService {
  constructor(
    private localRepo: TaskLocalRepository,
    private remote: TaskRemoteService,
    private network: NetworkService
  ) {}

  async list(): Promise<LocalTask[]> {
    return this.localRepo.getAll();
  }

  async create(payload: CreateTaskRequest): Promise<LocalTask> {
    const now = new Date().toISOString();
    const online = this.network.isOnline();

    if (online) {
      const remoteTask = await firstValueFrom(this.remote.createTask(payload));
      const localTask = this.fromDto(remoteTask);
      return this.localRepo.upsert({ ...localTask, syncStatus: 'synced' });
    }
    
    const pending: LocalTask = {
      title: payload.title,
      description: payload.description ?? null,
      isCompleted: false,
      syncStatus: 'pending_create',
      createdAt: now,
      updatedAt: now,
      deleted: false,
      serverId: null
    };
    return this.localRepo.upsert(pending);
  }

  async update(localId: number, payload: UpdateTaskRequest): Promise<void> {
    const task = await this.localRepo.getByLocalId(localId);
    if (!task) return;
    const now = new Date().toISOString();
    const online = this.network.isOnline();

    if (online && task.serverId) {
      const remoteTask = await firstValueFrom(this.remote.updateTask(task.serverId, {
        title: payload.title ?? task.title,
        description: payload.description ?? task.description,
        isCompleted: payload.isCompleted ?? task.isCompleted
      }));
      const mapped = this.fromDto(remoteTask);
      await this.localRepo.upsert({ ...mapped, localId, syncStatus: 'synced' });
      return;
    }

    await this.localRepo.upsert({
      ...task,
      ...payload,
      isCompleted: payload.isCompleted ?? task.isCompleted,
      syncStatus: task.syncStatus === 'pending_create' ? 'pending_create' : 'pending_update',
      updatedAt: now
    });
  }

  async complete(localId: number): Promise<void> {
    const task = await this.localRepo.getByLocalId(localId);
    if (!task) return;
    const now = new Date().toISOString();
    const online = this.network.isOnline();

    if (online && task.serverId) {
      await firstValueFrom(this.remote.completeTask(task.serverId));
      await this.localRepo.markCompleted(localId, 'synced', now);
      return;
    }

    await this.localRepo.markCompleted(localId, task.syncStatus === 'pending_create' ? 'pending_create' : 'pending_update', now);
  }

  async delete(localId: number): Promise<void> {
    const task = await this.localRepo.getByLocalId(localId);
    if (!task) return;

    if (this.network.isOnline() && task.serverId) {
      await firstValueFrom(this.remote.deleteTask(task.serverId));
      await this.localRepo.deleteLocal(localId);
      return;
    }

    if (!task.serverId) {
      await this.localRepo.deleteLocal(localId);
    } else {
      await this.localRepo.markPendingDelete(localId);
    }
  }

  fromDto(dto: TaskDto): LocalTask {
    return {
      localId: undefined,
      serverId: dto.id,
      title: dto.title,
      description: dto.description ?? null,
      isCompleted: dto.is_completed,
      syncStatus: 'synced',
      deleted: false,
      createdAt: dto.created_at,
      updatedAt: dto.updated_at
    };
  }
}
