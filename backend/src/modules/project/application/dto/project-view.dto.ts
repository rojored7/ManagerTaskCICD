// DTOs for project views and preferences

export type ProjectViewType = 'kanban' | 'list' | 'calendar' | 'board';
export type TaskSortOrder = 'createdAt' | 'title' | 'priority' | 'dueDate';
export type TaskGrouping =
  | 'none'
  | 'status'
  | 'priority'
  | 'dueDate'
  | 'assignee';

// Kanban View DTOs
export class KanbanCardDto {
  id: string;
  title: string;
  description?: string;
  priority: string;
  dueDate?: Date;
  tags: string[];
  assigneeId?: string;
  order?: number;
}

export class KanbanColumnDto {
  id: string;
  name: string;
  cards: KanbanCardDto[];
}

export class KanbanViewDto {
  viewType: 'kanban';
  columns: KanbanColumnDto[];
  settings: {
    showEmptyColumns: boolean;
    columnWidth: number;
  };
}

// List View DTOs
export class ListItemDto {
  id: string;
  title: string;
  status: string;
  priority: string;
  completed: boolean;
  dueDate?: Date;
  tags: string[];
}

export class ListGroupDto {
  id: string;
  name: string;
  items: ListItemDto[];
}

export class ListViewDto {
  viewType: 'list';
  groups: ListGroupDto[];
  settings: {
    groupBy: TaskGrouping;
    sortOrder: TaskSortOrder;
    showSubtasks: boolean;
    compactMode: boolean;
  };
}

// Calendar View DTOs
export class CalendarEventDto {
  id: string;
  title: string;
  start: Date;
  end: Date;
  color: string;
  allDay: boolean;
}

export class CalendarViewDto {
  viewType: 'calendar';
  currentMonth: number;
  currentYear: number;
  events: CalendarEventDto[];
  unscheduledTasks: ListItemDto[];
  settings: {
    weekStartsOn: 'monday' | 'sunday';
    showWeekends: boolean;
    showWeekNumbers: boolean;
  };
}

// View Preferences DTO
export class ViewPreferencesDto {
  viewType?: ProjectViewType;
  sortOrder?: TaskSortOrder;
  groupBy?: TaskGrouping;
  showCompletedTasks?: boolean;
}
