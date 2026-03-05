import { Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { AuthService } from '../../features/auth/services/auth.service';
import { NetworkService } from '../../core/services/network.service';
import { TaskLocalRepository } from '../../database/sqlite/task-local.repository';
import { TaskRemoteService } from '../../features/tasks/services/task-remote.service';
import { LocalTask } from '../../core/models/task.model';

@Injectable({ providedIn: 'root' })
export class SyncService {
  private syncing = false;

  constructor(
    private network: NetworkService,
    private auth: AuthService,
    private localRepo: TaskLocalRepository,
    private remote: TaskRemoteService
  ) {}

  async bootstrap(): Promise<void> {
    await this.auth.restoreSession();
    this.network.onlineChanges.subscribe(async isOnline => {
      if (isOnline && this.auth.isAuthenticated()) {
        await this.syncPending();
      }
    });
  }

  async syncPending(): Promise<void> {
    if (this.syncing || !this.network.isOnline() || !this.auth.isAuthenticated()) return;
    this.syncing = true;
    try {
      const pending = await this.localRepo.getPending();
      for (const task of pending) {
        await this.syncTask(task);
      }
      // Optional: refresh with server as source of truth after pushes
      const remoteTasks = await firstValueFrom(this.remote.getTasks());
      const mapped = remoteTasks.map(t => ({
        localId: undefined,
        serverId: t.id,
        title: t.title,
        description: t.description ?? null,
        isCompleted: t.is_completed,
        syncStatus: 'synced' as const,
        deleted: false,
        createdAt: t.created_at,
        updatedAt: t.updated_at
      }));
      await this.localRepo.replaceWithRemote(mapped);
    } catch (err) {
      console.error('Sync error', err);
    } finally {
      this.syncing = false;
    }
  }

  private async syncTask(task: LocalTask): Promise<void> {
    switch (task.syncStatus) {
      case 'pending_create': {
        const created = await firstValueFrom(this.remote.createTask({
          title: task.title,
          description: task.description ?? undefined
        }));
        await this.localRepo.upsert({
          ...task,
          serverId: created.id,
          syncStatus: 'synced',
          createdAt: created.created_at,
          updatedAt: created.updated_at
        });
        break;
      }
      case 'pending_update': {
        if (!task.serverId) return;
        const updated = await firstValueFrom(
          this.remote.updateTask(task.serverId, {
            title: task.title,
            description: task.description ?? undefined,
            isCompleted: task.isCompleted
          })
        );
        await this.localRepo.upsert({
          ...task,
          syncStatus: 'synced',
          createdAt: updated.created_at,
          updatedAt: updated.updated_at
        });
        break;
      }
      case 'pending_delete': {
        if (task.serverId) {
          await firstValueFrom(this.remote.deleteTask(task.serverId));
        }
        await this.localRepo.deleteLocal(task.localId!);
        break;
      }
      default:
        break;
    }
  }
}
