/**
 * Task Management Type Definitions
 * Central type definitions for the task management system
 */

// Define TaskStatus as const object for iteration support
export const TaskStatus = {
  TODO: 'TODO',
  IN_PROGRESS: 'IN_PROGRESS',
  DONE: 'DONE',
  ARCHIVED: 'ARCHIVED',
} as const;

export type TaskStatus = typeof TaskStatus[keyof typeof TaskStatus];

// Define Priority as const object for iteration support
export const Priority = {
  LOW: 'LOW',
  MEDIUM: 'MEDIUM',
  HIGH: 'HIGH',
  URGENT: 'URGENT',
} as const;

export type Priority = typeof Priority[keyof typeof Priority];

export interface Task {
  id: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: Priority;
  dueDate: string | null;
  tags: string[];
  assignedTo: string | null;
  estimatedHours: number | null;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
  parentTaskId?: string | null;
  userId: string;
  order?: number;
  attachments?: TaskAttachment[];
  comments?: TaskComment[];
  subtasks?: Task[];
}

export interface TaskAttachment {
  id: string;
  taskId: string;
  filename: string;
  contentType: string;
  size: number;
  url?: string;
  uploadedAt: string;
  uploadedBy: string;
}

export interface TaskComment {
  id: string;
  taskId: string;
  content: string;
  userId: string;
  username?: string;
  createdAt: string;
  updatedAt: string;
  mentions?: string[];
}

export interface CreateTaskDTO {
  title: string;
  description?: string;
  priority?: Priority;
  dueDate?: string;
  tags?: string[];
  parentTaskId?: string;
  assignedTo?: string;
  estimatedHours?: number;
}

export interface UpdateTaskDTO {
  title?: string;
  description?: string;
  priority?: Priority;
  dueDate?: string;
  tags?: string[];
  assignedTo?: string;
  estimatedHours?: number;
}

export interface ChangeStatusDTO {
  status: TaskStatus;
}

export interface TaskFilters {
  status?: TaskStatus[];
  priority?: Priority[];
  dueDateFrom?: string;
  dueDateTo?: string;
  tags?: string[];
  assignedTo?: string;
  parentTaskId?: string | null;
  sortBy?: 'createdAt' | 'dueDate' | 'priority' | 'title' | 'status';
  sortOrder?: 'ASC' | 'DESC';
  page?: number;
  limit?: number;
  search?: string;
}

export interface TaskListResponse {
  tasks: Task[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface CreateCommentDTO {
  content: string;
  mentions?: string[];
}

export interface UploadUrlRequest {
  filename: string;
  contentType: string;
}

export interface UploadUrlResponse {
  uploadUrl: string;
  fileId: string;
  expiresIn: number;
}

// Status transition rules
export const VALID_STATUS_TRANSITIONS: Record<TaskStatus, TaskStatus[]> = {
  [TaskStatus.TODO]: [TaskStatus.IN_PROGRESS, TaskStatus.ARCHIVED],
  [TaskStatus.IN_PROGRESS]: [TaskStatus.TODO, TaskStatus.DONE, TaskStatus.ARCHIVED],
  [TaskStatus.DONE]: [TaskStatus.ARCHIVED],
  [TaskStatus.ARCHIVED]: [],
};

// Helper function to check if a status transition is valid
export const isValidStatusTransition = (from: TaskStatus, to: TaskStatus): boolean => {
  return VALID_STATUS_TRANSITIONS[from]?.includes(to) ?? false;
};

// Priority configuration
export const PRIORITY_CONFIG: Record<Priority, {
  label: string;
  color: string;
  bgClass: string;
  textClass: string;
  borderClass: string;
}> = {
  [Priority.URGENT]: {
    label: 'Urgent',
    color: 'red',
    bgClass: 'bg-red-100',
    textClass: 'text-red-800',
    borderClass: 'border-red-300',
  },
  [Priority.HIGH]: {
    label: 'High',
    color: 'orange',
    bgClass: 'bg-orange-100',
    textClass: 'text-orange-800',
    borderClass: 'border-orange-300',
  },
  [Priority.MEDIUM]: {
    label: 'Medium',
    color: 'yellow',
    bgClass: 'bg-yellow-100',
    textClass: 'text-yellow-800',
    borderClass: 'border-yellow-300',
  },
  [Priority.LOW]: {
    label: 'Low',
    color: 'blue',
    bgClass: 'bg-blue-100',
    textClass: 'text-blue-800',
    borderClass: 'border-blue-300',
  },
};

// Status configuration
export const STATUS_CONFIG: Record<TaskStatus, {
  label: string;
  color: string;
  bgClass: string;
  textClass: string;
  borderClass: string;
  icon: string;
}> = {
  [TaskStatus.TODO]: {
    label: 'To Do',
    color: 'gray',
    bgClass: 'bg-gray-100',
    textClass: 'text-gray-800',
    borderClass: 'border-gray-300',
    icon: 'Clock',
  },
  [TaskStatus.IN_PROGRESS]: {
    label: 'In Progress',
    color: 'blue',
    bgClass: 'bg-blue-100',
    textClass: 'text-blue-800',
    borderClass: 'border-blue-300',
    icon: 'PlayCircle',
  },
  [TaskStatus.DONE]: {
    label: 'Done',
    color: 'green',
    bgClass: 'bg-green-100',
    textClass: 'text-green-800',
    borderClass: 'border-green-300',
    icon: 'CheckCircle',
  },
  [TaskStatus.ARCHIVED]: {
    label: 'Archived',
    color: 'gray',
    bgClass: 'bg-gray-50',
    textClass: 'text-gray-500',
    borderClass: 'border-gray-200',
    icon: 'Archive',
  },
};