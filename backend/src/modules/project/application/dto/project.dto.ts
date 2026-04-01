import { ProjectStatsDto } from './project-stats.dto';

export class ProjectSettingsDto {
  defaultView: 'list' | 'kanban' | 'calendar';
  sortOrder: 'createdAt' | 'priority' | 'dueDate' | 'title' | 'manual';
  groupBy: 'status' | 'priority' | 'assignee' | 'none' | 'dueDate';
  showCompletedTasks: boolean;
  showSubtasks: boolean;
  theme: 'light' | 'dark' | 'auto';
}

export class ProjectDto {
  id: string;
  name: string;
  description: string | null;
  color: string;
  icon: string | null;
  userId: string;
  isArchived: boolean;
  settings: ProjectSettingsDto;
  stats?: ProjectStatsDto;
  createdAt: Date;
  updatedAt: Date;
}
