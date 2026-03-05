import { Injectable } from '@angular/core';
import { SQLiteDBConnection } from '@capacitor-community/sqlite';
import { LocalTask, SyncStatus } from '../../core/models/task.model';
import { SQLiteService } from './sqlite.service';

@Injectable({ providedIn: 'root' })
export class TaskLocalRepository {
  constructor(private sqlite: SQLiteService) {}

  private mapRow(row: any): LocalTask {
    return {
      localId: row.local_id,
      serverId: row.server_id,
      title: row.title,
      description: row.description,
      isCompleted: !!row.is_completed,
      syncStatus: row.sync_status as SyncStatus,
      deleted: !!row.deleted,
      createdAt: row.created_at,
      updatedAt: row.updated_at
    };
  }

  async getAll(): Promise<LocalTask[]> {
    const db = await this.sqlite.getDb();
    const result = await db.query('SELECT * FROM tasks WHERE deleted = 0 ORDER BY created_at DESC');
    return (result.values ?? []).map(row => this.mapRow(row));
  }

  async getPending(): Promise<LocalTask[]> {
    const db = await this.sqlite.getDb();
    const result = await db.query('SELECT * FROM tasks WHERE sync_status != ? OR deleted = 1', ['synced']);
    return (result.values ?? []).map(row => this.mapRow(row));
  }

  async getByLocalId(id: number): Promise<LocalTask | null> {
    const db = await this.sqlite.getDb();
    const result = await db.query('SELECT * FROM tasks WHERE local_id = ?', [id]);
    const row = result.values?.[0];
    return row ? this.mapRow(row) : null;
  }

  async upsert(task: LocalTask): Promise<LocalTask> {
    const db = await this.sqlite.getDb();
    if (task.localId) {
      await db.run(
        `UPDATE tasks SET title = ?, description = ?, is_completed = ?, sync_status = ?, deleted = ?, updated_at = ? WHERE local_id = ?`,
        [task.title, task.description, task.isCompleted ? 1 : 0, task.syncStatus, task.deleted ? 1 : 0, task.updatedAt, task.localId]
      );
      return { ...task };
    }
    const result = await db.run(
      `INSERT INTO tasks (server_id, title, description, is_completed, sync_status, deleted, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [task.serverId ?? null, task.title, task.description, task.isCompleted ? 1 : 0, task.syncStatus, task.deleted ? 1 : 0, task.createdAt, task.updatedAt]
    );
    const lastId = (result.changes && result.changes.lastId) ?? undefined;
    return { ...task, localId: lastId };
  }

  async markCompleted(localId: number, syncStatus: SyncStatus, updatedAt: string): Promise<void> {
    const db = await this.sqlite.getDb();
    await db.run('UPDATE tasks SET is_completed = 1, sync_status = ?, updated_at = ? WHERE local_id = ?', [syncStatus, updatedAt, localId]);
  }

  async markPendingDelete(localId: number): Promise<void> {
    const db = await this.sqlite.getDb();
    await db.run('UPDATE tasks SET deleted = 1, sync_status = ? WHERE local_id = ?', ['pending_delete', localId]);
  }

  async deleteLocal(localId: number): Promise<void> {
    const db = await this.sqlite.getDb();
    await db.run('DELETE FROM tasks WHERE local_id = ?', [localId]);
  }

  async replaceWithRemote(tasks: LocalTask[]): Promise<void> {
    const db = await this.sqlite.getDb();
    await db.execute('DELETE FROM tasks');
    for (const task of tasks) {
      await this.upsert({ ...task, syncStatus: 'synced', deleted: false });
    }
  }
}
