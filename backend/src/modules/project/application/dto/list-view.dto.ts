import { TaskCardDto } from './kanban-view.dto';

export class TaskGroupDto {
  groupKey: string;
  groupLabel: string;
  tasks: TaskCardDto[];
  taskCount: number;
}

export class ListViewDto {
  projectId: string;
  projectName: string;
  groupBy: 'status' | 'priority' | 'dueDate' | 'assignee' | 'none';
  groups: TaskGroupDto[];
  totalTasks: number;
  settings: {
    sortOrder: 'createdAt' | 'priority' | 'dueDate' | 'title' | 'manual';
    showCompletedTasks: boolean;
    showSubtasks: boolean;
  };
}
