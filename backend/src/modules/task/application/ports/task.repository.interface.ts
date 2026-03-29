import {
  Task,
  TaskStatus,
  TaskPriority,
} from '../../domain/entities/task.entity';

export interface TaskFilters {
  userId?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  search?: string;
  tags?: string[];
  dueDateFrom?: Date;
  dueDateTo?: Date;
}

export interface ITaskRepository {
  findById(id: string): Promise<Task | null>;
  findByUserId(userId: string, filters?: TaskFilters): Promise<Task[]>;
  save(task: Task): Promise<Task>;
  delete(id: string): Promise<void>;
  existsById(id: string): Promise<boolean>;
}
