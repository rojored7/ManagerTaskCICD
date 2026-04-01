export class TaskCountByStatusDto {
  todo: number;
  inProgress: number;
  done: number;
  archived: number;
}

export class ProjectStatsDto {
  totalTasks: number;
  tasksByStatus: TaskCountByStatusDto;
  completionPercentage: number;
  activeTaskCount: number;
  overdueTaskCount: number;
  velocity?: number; // Tasks completed per day (optional, calculated on demand)
  estimatedCompletionDate?: Date | null; // Optional, calculated on demand
}
