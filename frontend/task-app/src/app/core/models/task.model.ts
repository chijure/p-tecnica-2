export interface Task {
  id: number;
  title: string;
  description?: string;
  completed: boolean;
  is_completed?: boolean; // raw api compatibility
  created_at?: string;
  updated_at?: string;
}

export interface CreateTaskRequest {
  title: string;
  description?: string;
}

export interface UpdateTaskRequest {
  title?: string;
  description?: string;
  is_completed?: boolean;
}
