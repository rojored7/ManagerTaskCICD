/**
 * Project Management Type Definitions
 * Central type definitions for the project management system
 */

// Project view types
export type ProjectView = 'list' | 'kanban' | 'calendar';
export type ProjectSortOrder = 'createdAt' | 'priority' | 'dueDate' | 'title';
export type ProjectGroupBy = 'status' | 'priority' | 'assignee' | 'none';
export type ProjectTheme = 'light' | 'dark' | 'auto';

// Project settings interface
export interface ProjectSettings {
  defaultView?: ProjectView;
  sortOrder?: ProjectSortOrder;
  groupBy?: ProjectGroupBy;
  showCompletedTasks?: boolean;
  showSubtasks?: boolean;
  theme?: ProjectTheme;
}

// Main Project interface
export interface Project {
  id: string;
  userId: string;
  name: string;
  description: string | null;
  color: string;
  icon: string | null;
  isArchived: boolean;
  settings: ProjectSettings;
  createdAt: string;
  updatedAt: string;
  taskCount?: number;
  completedTaskCount?: number;
  progress?: number;
  tags?: string[];
}

// DTOs for API requests
export interface CreateProjectDto {
  name: string;
  description?: string;
  color?: string;
  icon?: string;
  settings?: ProjectSettings;
}

export interface UpdateProjectDto {
  name?: string;
  description?: string;
  color?: string;
  icon?: string;
  isArchived?: boolean;
  settings?: ProjectSettings;
}

// View preferences DTO
export interface ViewPreferencesDto {
  defaultView?: ProjectView;
  sortOrder?: ProjectSortOrder;
  groupBy?: ProjectGroupBy;
  showCompletedTasks?: boolean;
  showSubtasks?: boolean;
  theme?: ProjectTheme;
}

// Project list response
export interface ProjectListResponse {
  items: Project[];
  total: number;
  page: number;
  limit: number;
}

// Project progress response
export interface ProjectProgress {
  projectId: string;
  totalTasks: number;
  completedTasks: number;
  inProgressTasks: number;
  todoTasks: number;
  archivedTasks: number;
  percentage: number;
}

// Template types
export interface ProjectTemplate {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  defaultTasks: {
    title: string;
    description: string;
    status: string;
    priority: string;
  }[];
}

// Kanban view data
export interface KanbanColumn {
  status: string;
  label: string;
  tasks: KanbanTask[];
  color: string;
}

export interface KanbanTask {
  id: string;
  title: string;
  description: string | null;
  status: string;
  priority: string;
  dueDate: string | null;
  tags: string[];
  assignedTo: string | null;
}

export interface KanbanViewData {
  projectId: string;
  columns: KanbanColumn[];
}

// List view data
export interface ListViewTask {
  id: string;
  title: string;
  status: string;
  priority: string;
  dueDate: string | null;
  tags: string[];
  assignedTo: string | null;
  estimatedHours: number | null;
  completedAt: string | null;
}

export interface ListViewData {
  projectId: string;
  tasks: ListViewTask[];
  total: number;
}

// Calendar view data
export interface CalendarTask {
  id: string;
  title: string;
  dueDate: string;
  priority: string;
  status: string;
}

export interface CalendarViewData {
  projectId: string;
  tasks: CalendarTask[];
  unscheduledTasks: CalendarTask[];
}

// Project query filters
export interface ProjectFilters {
  includeArchived?: boolean;
  sortBy?: 'name' | 'createdAt' | 'updatedAt';
  sortOrder?: 'ASC' | 'DESC';
  page?: number;
  limit?: number;
}

// Default color palette for projects
export const PROJECT_COLORS = [
  '#3B82F6', // Blue
  '#10B981', // Green
  '#F59E0B', // Amber
  '#EF4444', // Red
  '#8B5CF6', // Violet
  '#EC4899', // Pink
  '#06B6D4', // Cyan
  '#F97316', // Orange
  '#84CC16', // Lime
  '#6366F1', // Indigo
] as const;

// Default icons for projects
export const PROJECT_ICONS = [
  'Folder',
  'FolderOpen',
  'Briefcase',
  'Clipboard',
  'CheckSquare',
  'Zap',
  'Star',
  'Heart',
  'Rocket',
  'Target',
  'Trophy',
  'Flag',
] as const;
