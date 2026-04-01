import { IsOptional, IsEnum, IsBoolean } from 'class-validator';

export class ViewPreferencesApiDto {
  @IsOptional()
  @IsEnum(['list', 'kanban', 'calendar'], {
    message: 'viewType must be list, kanban, or calendar',
  })
  viewType?: 'list' | 'kanban' | 'calendar';

  @IsOptional()
  @IsEnum(['createdAt', 'priority', 'dueDate', 'title'], {
    message: 'sortOrder must be createdAt, priority, dueDate, or title',
  })
  sortOrder?: 'createdAt' | 'priority' | 'dueDate' | 'title';

  @IsOptional()
  @IsEnum(['status', 'priority', 'assignee', 'none'], {
    message: 'groupBy must be status, priority, assignee, or none',
  })
  groupBy?: 'status' | 'priority' | 'assignee' | 'none';

  @IsOptional()
  @IsBoolean({ message: 'showCompletedTasks must be a boolean' })
  showCompletedTasks?: boolean;
}
