/**
 * Task API Client
 * Handles all HTTP requests related to task management
 */

import { apiClient } from '@/services/api';
import type {
  Task,
  CreateTaskDTO,
  UpdateTaskDTO,
  ChangeStatusDTO,
  TaskFilters,
  TaskListResponse,
  TaskComment,
  CreateCommentDTO,
  UploadUrlRequest,
  UploadUrlResponse,
  TaskAttachment,
} from '../types/task.types';

const TASK_API_BASE = '/tasks';

export const taskApi = {
  /**
   * Create a new task
   */
  createTask: async (data: CreateTaskDTO): Promise<Task> => {
    const response = await apiClient.post<Task>(TASK_API_BASE, data);
    return response.data;
  },

  /**
   * Get tasks with optional filters, pagination, and sorting
   */
  getTasks: async (filters?: TaskFilters): Promise<TaskListResponse> => {
    const params = new URLSearchParams();

    if (filters) {
      // Handle array parameters
      if (filters.status?.length) {
        filters.status.forEach(s => params.append('status', s));
      }
      if (filters.priority?.length) {
        filters.priority.forEach(p => params.append('priority', p));
      }
      if (filters.tags?.length) {
        filters.tags.forEach(t => params.append('tags', t));
      }

      // Handle single value parameters
      if (filters.dueDateFrom) params.append('dueDateFrom', filters.dueDateFrom);
      if (filters.dueDateTo) params.append('dueDateTo', filters.dueDateTo);
      if (filters.assignedTo) params.append('assignedTo', filters.assignedTo);
      if (filters.parentTaskId !== undefined) {
        params.append('parentTaskId', filters.parentTaskId || 'null');
      }
      if (filters.sortBy) params.append('sortBy', filters.sortBy);
      if (filters.sortOrder) params.append('sortOrder', filters.sortOrder);
      if (filters.page) params.append('page', filters.page.toString());
      if (filters.limit) params.append('limit', filters.limit.toString());
      if (filters.search) params.append('search', filters.search);
    }

    const response = await apiClient.get<TaskListResponse>(
      `${TASK_API_BASE}?${params.toString()}`
    );
    return response.data;
  },

  /**
   * Get a single task by ID
   */
  getTaskById: async (id: string): Promise<Task> => {
    const response = await apiClient.get<Task>(`${TASK_API_BASE}/${id}`);
    return response.data;
  },

  /**
   * Update a task
   */
  updateTask: async (id: string, data: UpdateTaskDTO): Promise<Task> => {
    const response = await apiClient.patch<Task>(`${TASK_API_BASE}/${id}`, data);
    return response.data;
  },

  /**
   * Change task status
   */
  changeTaskStatus: async (id: string, status: string): Promise<Task> => {
    const response = await apiClient.patch<Task>(
      `${TASK_API_BASE}/${id}/status`,
      { status } as ChangeStatusDTO
    );
    return response.data;
  },

  /**
   * Delete a task (soft delete)
   */
  deleteTask: async (id: string): Promise<void> => {
    await apiClient.delete(`${TASK_API_BASE}/${id}`);
  },

  /**
   * Get subtasks of a task
   */
  getSubtasks: async (id: string): Promise<Task[]> => {
    const response = await apiClient.get<Task[]>(`${TASK_API_BASE}/${id}/subtasks`);
    return response.data;
  },

  /**
   * Search tasks using full-text search
   */
  searchTasks: async (query: string): Promise<Task[]> => {
    const response = await apiClient.get<Task[]>(`${TASK_API_BASE}/search`, {
      params: { q: query },
    });
    return response.data;
  },

  /**
   * Add a comment to a task
   */
  addComment: async (taskId: string, data: CreateCommentDTO): Promise<TaskComment> => {
    const response = await apiClient.post<TaskComment>(
      `${TASK_API_BASE}/${taskId}/comments`,
      data
    );
    return response.data;
  },

  /**
   * Get comments for a task
   */
  getComments: async (taskId: string): Promise<TaskComment[]> => {
    const response = await apiClient.get<TaskComment[]>(
      `${TASK_API_BASE}/${taskId}/comments`
    );
    return response.data;
  },

  /**
   * Delete a comment
   */
  deleteComment: async (taskId: string, commentId: string): Promise<void> => {
    await apiClient.delete(`${TASK_API_BASE}/${taskId}/comments/${commentId}`);
  },

  /**
   * Get presigned URL for file upload
   */
  getUploadUrl: async (
    taskId: string,
    data: UploadUrlRequest
  ): Promise<UploadUrlResponse> => {
    const response = await apiClient.post<UploadUrlResponse>(
      `${TASK_API_BASE}/${taskId}/attachments`,
      data
    );
    return response.data;
  },

  /**
   * Upload file to S3 using presigned URL
   */
  uploadFile: async (uploadUrl: string, file: File): Promise<void> => {
    // Direct upload to S3, no auth headers needed
    const response = await fetch(uploadUrl, {
      method: 'PUT',
      body: file,
      headers: {
        'Content-Type': file.type,
      },
    });

    if (!response.ok) {
      throw new Error(`File upload failed: ${response.statusText}`);
    }
  },

  /**
   * Get attachments for a task
   */
  getAttachments: async (taskId: string): Promise<TaskAttachment[]> => {
    const response = await apiClient.get<TaskAttachment[]>(
      `${TASK_API_BASE}/${taskId}/attachments`
    );
    return response.data;
  },

  /**
   * Delete an attachment
   */
  deleteAttachment: async (taskId: string, attachmentId: string): Promise<void> => {
    await apiClient.delete(`${TASK_API_BASE}/${taskId}/attachments/${attachmentId}`);
  },

  /**
   * Batch update multiple tasks
   */
  batchUpdateTasks: async (
    taskIds: string[],
    data: UpdateTaskDTO
  ): Promise<Task[]> => {
    const response = await apiClient.patch<Task[]>(`${TASK_API_BASE}/batch`, {
      taskIds,
      updates: data,
    });
    return response.data;
  },

  /**
   * Get task statistics for the current user
   */
  getTaskStats: async (): Promise<{
    total: number;
    pending: number;
    inProgress: number;
    completed: number;
    overdue: number;
  }> => {
    const response = await apiClient.get<{ total: number; pending: number; inProgress: number; completed: number; overdue: number; }>(`${TASK_API_BASE}/stats`);
    return response.data;
  },
};