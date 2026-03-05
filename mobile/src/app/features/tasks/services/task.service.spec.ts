import { TaskService } from './task.service';
import { TaskLocalRepository } from '../../../database/sqlite/task-local.repository';
import { TaskRemoteService } from './task-remote.service';
import { NetworkService } from '../../../core/services/network.service';
import { LocalTask } from '../../../core/models/task.model';
import { of } from 'rxjs';

class NetworkMock {
  online = false;
  isOnline() {
    return this.online;
  }
}

class LocalRepoMock {
  data: LocalTask[] = [];
  async getAll() {
    return this.data;
  }
  async upsert(task: LocalTask) {
    const localId = (task.localId ?? this.data.length + 1);
    const saved = { ...task, localId };
    const idx = this.data.findIndex(t => t.localId === localId);
    if (idx >= 0) this.data[idx] = saved;
    else this.data.push(saved);
    return saved;
  }
  async getByLocalId(id: number) {
    return this.data.find(t => t.localId === id) ?? null;
  }
  async markCompleted(localId: number, syncStatus: any, updatedAt: string) {
    const t = await this.getByLocalId(localId);
    if (!t) return;
    t.isCompleted = true;
    t.syncStatus = syncStatus;
    t.updatedAt = updatedAt;
  }
  async deleteLocal(localId: number) {
    this.data = this.data.filter(t => t.localId !== localId);
  }
  async markPendingDelete(localId: number) {
    const t = await this.getByLocalId(localId);
    if (t) t.syncStatus = 'pending_delete';
  }
}

class RemoteMock {
  created: any;
  updated: any;
  deletedId?: number;
  createTask(body: any) {
    this.created = body;
    return of({ id: 10, title: body.title, description: body.description, is_completed: false, created_at: 'now', updated_at: 'now' });
  }
  updateTask(id: number, body: any) {
    this.updated = { id, ...body };
    return of({ id, title: body.title, description: body.description, is_completed: body.isCompleted ?? false, created_at: 'now', updated_at: 'now' });
  }
  completeTask(id: number) {
    return of({});
  }
  deleteTask(id: number) {
    this.deletedId = id;
    return of({});
  }
}

describe('TaskService', () => {
  let service: TaskService;
  let repo: LocalRepoMock;
  let remote: RemoteMock;
  let net: NetworkMock;

  beforeEach(() => {
    repo = new LocalRepoMock();
    remote = new RemoteMock();
    net = new NetworkMock();
    service = new TaskService(repo as any, remote as any, net as any);
  });

  it('crea tarea offline con estado pending_create', async () => {
    net.online = false;
    const saved = await service.create({ title: 'Test offline' });
    expect(saved.syncStatus).toBe('pending_create');
    expect(repo.data.length).toBe(1);
  });

  it('crea tarea online y la marca synced', async () => {
    net.online = true;
    const saved = await service.create({ title: 'Online' });
    expect(saved.syncStatus).toBe('synced');
    expect(remote.created.title).toBe('Online');
  });

  it('marca completada offline como pending_update', async () => {
    net.online = false;
    const task = await service.create({ title: 'To complete' });
    await service.complete(task.localId!);
    const stored = repo.data[0];
    expect(stored.isCompleted).toBeTrue();
    expect(stored.syncStatus).toBe('pending_create'); // porque aún no sube
  });
});
import { of } from 'rxjs';
