export type SyncStatus = 'synced' | 'pending_create' | 'pending_update' | 'pending_delete';

export interface LocalTask {
  localId?: number;
  serverId?: number | null;
  title: string;
  description?: string | null;
  isCompleted: boolean;
  syncStatus: SyncStatus;
  deleted?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface TaskDto {
  id: number;
  title: string;
  description?: string | null;
  is_completed: boolean;
  created_at: string;
  updated_at: string;
}

export interface CreateTaskRequest {
  title: string;
  description?: string | null;
}

export interface UpdateTaskRequest {
  title?: string;
  description?: string | null;
  isCompleted?: boolean;
}
