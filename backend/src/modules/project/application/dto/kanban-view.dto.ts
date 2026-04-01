export class TaskCardDto {
  id: string;
  title: string;
  description: string | null;
  priority: 'URGENT' | 'HIGH' | 'MEDIUM' | 'LOW' | 'NONE';
  dueDate: Date | null;
  assignedTo: string | null;
  tags: string[];
  subtaskCount?: number;
  completedSubtaskCount?: number;
  createdAt: Date;
  updatedAt: Date;
}

export class KanbanColumnDto {
  status: 'TODO' | 'IN_PROGRESS' | 'DONE' | 'ARCHIVED';
  title: string;
  tasks: TaskCardDto[];
  taskCount: number;
}

export class KanbanViewDto {
  projectId: string;
  projectName: string;
  columns: KanbanColumnDto[];
  totalTasks: number;
  settings: {
    showCompletedTasks: boolean;
    showSubtasks: boolean;
  };
}
