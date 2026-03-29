/**
 * Task Mutation Hooks
 * React Query hooks for modifying task data
 */

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { taskApi } from '../api/taskApi';
import { TASK_QUERY_KEYS } from './useTaskQueries';
import type {
  CreateTaskDTO,
  UpdateTaskDTO,
  CreateCommentDTO,
  UploadUrlRequest,
  Task,
  TaskStatus,
} from '../types/task.types';

// Type guard for API errors
interface ApiError {
  response?: {
    data?: {
      message?: string;
    };
  };
}

function isApiError(error: unknown): error is ApiError {
  return typeof error === 'object' && error !== null && 'response' in error;
}

/**
 * Hook to create a new task
 */
export function useCreateTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateTaskDTO) => taskApi.createTask(data),
    onSuccess: (newTask) => {
      // Invalidate and refetch task lists
      queryClient.invalidateQueries({ queryKey: TASK_QUERY_KEYS.lists() });
      queryClient.invalidateQueries({ queryKey: TASK_QUERY_KEYS.stats() });

      toast.success('Task created successfully');

      return newTask;
    },
    onError: (error: unknown) => {
      const message = (isApiError(error) && error.response?.data?.message) || 'Failed to create task';
      toast.error(message);
    },
  });
}

/**
 * Hook to update a task
 */
export function useUpdateTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateTaskDTO }) =>
      taskApi.updateTask(id, data),
    onMutate: async ({ id, data }) => {
      // Cancel any outgoing refetches
      await queryClient.cancelQueries({ queryKey: TASK_QUERY_KEYS.detail(id) });

      // Snapshot the previous value
      const previousTask = queryClient.getQueryData<Task>(TASK_QUERY_KEYS.detail(id));

      // Optimistically update to the new value
      if (previousTask) {
        queryClient.setQueryData<Task>(TASK_QUERY_KEYS.detail(id), {
          ...previousTask,
          ...data,
          updatedAt: new Date().toISOString(),
        });
      }

      return { previousTask, id };
    },
    onError: (err, { id }, context) => {
      // If the mutation fails, use the context returned from onMutate to roll back
      if (context?.previousTask) {
        queryClient.setQueryData(TASK_QUERY_KEYS.detail(id), context.previousTask);
      }

      const message = (isApiError(err) && err.response?.data?.message) || 'Failed to update task';
      toast.error(message);
    },
    onSuccess: (updatedTask, { id }) => {
      queryClient.setQueryData(TASK_QUERY_KEYS.detail(id), updatedTask);
      queryClient.invalidateQueries({ queryKey: TASK_QUERY_KEYS.lists() });

      toast.success('Task updated successfully');
    },
  });
}

/**
 * Hook to change task status
 */
export function useChangeTaskStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: TaskStatus }) =>
      taskApi.changeTaskStatus(id, status),
    onMutate: async ({ id, status }) => {
      await queryClient.cancelQueries({ queryKey: TASK_QUERY_KEYS.detail(id) });

      const previousTask = queryClient.getQueryData<Task>(TASK_QUERY_KEYS.detail(id));

      if (previousTask) {
        queryClient.setQueryData<Task>(TASK_QUERY_KEYS.detail(id), {
          ...previousTask,
          status,
          updatedAt: new Date().toISOString(),
        });
      }

      return { previousTask, id };
    },
    onError: (err, { id }, context) => {
      if (context?.previousTask) {
        queryClient.setQueryData(TASK_QUERY_KEYS.detail(id), context.previousTask);
      }

      const message = (isApiError(err) && err.response?.data?.message) || 'Failed to change task status';
      toast.error(message);
    },
    onSuccess: (updatedTask, { id }) => {
      queryClient.setQueryData(TASK_QUERY_KEYS.detail(id), updatedTask);
      queryClient.invalidateQueries({ queryKey: TASK_QUERY_KEYS.lists() });
      queryClient.invalidateQueries({ queryKey: TASK_QUERY_KEYS.stats() });

      toast.success('Task status updated');
    },
  });
}

/**
 * Hook to delete a task
 */
export function useDeleteTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => taskApi.deleteTask(id),
    onSuccess: (_, id) => {
      queryClient.removeQueries({ queryKey: TASK_QUERY_KEYS.detail(id) });
      queryClient.invalidateQueries({ queryKey: TASK_QUERY_KEYS.lists() });
      queryClient.invalidateQueries({ queryKey: TASK_QUERY_KEYS.stats() });

      toast.success('Task deleted successfully');
    },
    onError: (error: unknown) => {
      const message = (isApiError(error) && error.response?.data?.message) || 'Failed to delete task';
      toast.error(message);
    },
  });
}

/**
 * Hook to add a comment to a task
 */
export function useAddComment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ taskId, data }: { taskId: string; data: CreateCommentDTO }) =>
      taskApi.addComment(taskId, data),
    onSuccess: (_newComment, { taskId }) => {
      queryClient.invalidateQueries({ queryKey: TASK_QUERY_KEYS.comments(taskId) });

      toast.success('Comment added');
    },
    onError: (error: unknown) => {
      const message = (isApiError(error) && error.response?.data?.message) || 'Failed to add comment';
      toast.error(message);
    },
  });
}

/**
 * Hook to delete a comment
 */
export function useDeleteComment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ taskId, commentId }: { taskId: string; commentId: string }) =>
      taskApi.deleteComment(taskId, commentId),
    onSuccess: (_, { taskId }) => {
      queryClient.invalidateQueries({ queryKey: TASK_QUERY_KEYS.comments(taskId) });

      toast.success('Comment deleted');
    },
    onError: (error: unknown) => {
      const message = (isApiError(error) && error.response?.data?.message) || 'Failed to delete comment';
      toast.error(message);
    },
  });
}

/**
 * Hook to get upload URL and upload file
 */
export function useFileUpload() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      taskId,
      file,
    }: {
      taskId: string;
      file: File;
    }) => {
      // Step 1: Get presigned URL
      const uploadUrlData = await taskApi.getUploadUrl(taskId, {
        filename: file.name,
        contentType: file.type,
      } as UploadUrlRequest);

      // Step 2: Upload file to S3
      await taskApi.uploadFile(uploadUrlData.uploadUrl, file);

      return { taskId, fileId: uploadUrlData.fileId };
    },
    onSuccess: ({ taskId }) => {
      queryClient.invalidateQueries({ queryKey: TASK_QUERY_KEYS.attachments(taskId) });

      toast.success('File uploaded successfully');
    },
    onError: (error: unknown) => {
      const message = (isApiError(error) && error.response?.data?.message) || 'Failed to upload file';
      toast.error(message);
    },
  });
}

/**
 * Hook to delete an attachment
 */
export function useDeleteAttachment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      taskId,
      attachmentId,
    }: {
      taskId: string;
      attachmentId: string;
    }) => taskApi.deleteAttachment(taskId, attachmentId),
    onSuccess: (_, { taskId }) => {
      queryClient.invalidateQueries({ queryKey: TASK_QUERY_KEYS.attachments(taskId) });

      toast.success('File deleted');
    },
    onError: (error: unknown) => {
      const message = (isApiError(error) && error.response?.data?.message) || 'Failed to delete file';
      toast.error(message);
    },
  });
}

/**
 * Hook for batch task operations
 */
export function useBatchUpdateTasks() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      taskIds,
      updates,
    }: {
      taskIds: string[];
      updates: UpdateTaskDTO;
    }) => taskApi.batchUpdateTasks(taskIds, updates),
    onSuccess: (updatedTasks) => {
      // Invalidate all affected task details
      updatedTasks.forEach(task => {
        queryClient.setQueryData(TASK_QUERY_KEYS.detail(task.id), task);
      });

      queryClient.invalidateQueries({ queryKey: TASK_QUERY_KEYS.lists() });
      queryClient.invalidateQueries({ queryKey: TASK_QUERY_KEYS.stats() });

      toast.success(`${updatedTasks.length} tasks updated`);
    },
    onError: (error: unknown) => {
      const message = (isApiError(error) && error.response?.data?.message) || 'Failed to update tasks';
      toast.error(message);
    },
  });
}