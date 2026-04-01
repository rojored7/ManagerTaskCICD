/* eslint-disable @typescript-eslint/no-explicit-any */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor, act } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
  useCreateTask,
  useUpdateTask,
  useDeleteTask,
  useChangeTaskStatus,
} from './useTaskMutations';
import { taskApi } from '../api/taskApi';
import { createMockTask } from '@/test/utils';
import { toast } from 'sonner';

// Mock the API module with proper structure
vi.mock('../api/taskApi', () => ({
  taskApi: {
    createTask: vi.fn(),
    updateTask: vi.fn(),
    deleteTask: vi.fn(),
    changeTaskStatus: vi.fn(),
    getTasks: vi.fn(),
    getTaskById: vi.fn(),
    searchTasks: vi.fn(),
    getTaskComments: vi.fn(),
    createComment: vi.fn(),
    getUploadUrl: vi.fn(),
    deleteAttachment: vi.fn(),
  }
}));

// Mock toast notifications
vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
    loading: vi.fn(),
  },
}));

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });

  return ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}

describe('useTaskMutations', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('useCreateTask', () => {
    it('should create task successfully', async () => {
      const newTask = createMockTask({ id: 'new-task', title: 'New Task' });
      (taskApi.createTask as any).mockResolvedValue(newTask);

      const { result } = renderHook(() => useCreateTask(), {
        wrapper: createWrapper(),
      });

      expect(result.current.isPending).toBe(false);

      act(() => {
        result.current.mutate({
          title: 'New Task',
          description: 'Description',
          priority: 'MEDIUM',
        });
      });

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(result.current.data).toEqual(newTask);
      expect(taskApi.createTask).toHaveBeenCalledWith({
        title: 'New Task',
        description: 'Description',
        priority: 'MEDIUM',
      });
      expect(toast.success).toHaveBeenCalledWith('Task created successfully');
    });

    it('should handle creation error', async () => {
      const error = new Error('Failed to create task');
      (taskApi.createTask as any).mockRejectedValue(error);

      const { result } = renderHook(() => useCreateTask(), {
        wrapper: createWrapper(),
      });

      act(() => {
        result.current.mutate({ title: 'New Task', priority: 'MEDIUM' });
      });

      await waitFor(() => {
        expect(result.current.isError).toBe(true);
      });

      expect(result.current.error).toEqual(error);
      expect(toast.error).toHaveBeenCalledWith('Failed to create task');
    });

    it('should call onSuccess callback', async () => {
      const newTask = createMockTask();
      const onSuccess = vi.fn();
      (taskApi.createTask as any).mockResolvedValue(newTask);

      const { result } = renderHook(() => useCreateTask(), {
        wrapper: createWrapper(),
      });

      act(() => {
        result.current.mutate({ title: 'Task', priority: 'LOW' }, {
          onSuccess,
        });
      });

      await waitFor(() => {
        expect(onSuccess).toHaveBeenCalled();
        expect(onSuccess.mock.calls[0][0]).toEqual(newTask);
      });
    });

    it('should call onError callback', async () => {
      const error = new Error('Creation failed');
      const onError = vi.fn();
      (taskApi.createTask as any).mockRejectedValue(error);

      const { result } = renderHook(() => useCreateTask(), {
        wrapper: createWrapper(),
      });

      act(() => {
        result.current.mutate({ title: 'Task', priority: 'LOW' }, {
          onError,
        });
      });

      await waitFor(() => {
        expect(onError).toHaveBeenCalled();
        expect(onError.mock.calls[0][0]).toEqual(error);
      });
    });

    it('should invalidate tasks query on success', async () => {
      const newTask = createMockTask();
      (taskApi.createTask as any).mockResolvedValue(newTask);

      const queryClient = new QueryClient({
        defaultOptions: {
          queries: { retry: false },
          mutations: { retry: false },
        },
      });

      const invalidateQueries = vi.spyOn(queryClient, 'invalidateQueries');

      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
      );

      const { result } = renderHook(() => useCreateTask(), { wrapper });

      act(() => {
        result.current.mutate({ title: 'Task', priority: 'MEDIUM' });
      });

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(invalidateQueries).toHaveBeenCalledWith({ queryKey: ['tasks', 'list'] });
    });
  });

  describe('useUpdateTask', () => {
    it('should update task successfully', async () => {
      const updatedTask = createMockTask({ id: 'task-1', title: 'Updated Task' });
      (taskApi.updateTask as any).mockResolvedValue(updatedTask);

      const { result } = renderHook(() => useUpdateTask(), {
        wrapper: createWrapper(),
      });

      act(() => {
        result.current.mutate({
          id: 'task-1',
          data: { title: 'Updated Task' },
        });
      });

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(result.current.data).toEqual(updatedTask);
      expect(taskApi.updateTask).toHaveBeenCalledWith('task-1', {
        title: 'Updated Task',
      });
      expect(toast.success).toHaveBeenCalledWith('Task updated successfully');
    });

    it('should handle update error', async () => {
      const error = new Error('Failed to update');
      (taskApi.updateTask as any).mockRejectedValue(error);

      const { result } = renderHook(() => useUpdateTask(), {
        wrapper: createWrapper(),
      });

      act(() => {
        result.current.mutate({
          id: 'task-1',
          data: { title: 'Updated' },
        });
      });

      await waitFor(() => {
        expect(result.current.isError).toBe(true);
      });

      expect(toast.error).toHaveBeenCalledWith('Failed to update task');
    });

    it('should perform optimistic update', async () => {
      const originalTask = createMockTask({ id: 'task-1', title: 'Original' });
      const updatedTask = { ...originalTask, title: 'Updated' };

      (taskApi.updateTask as any).mockResolvedValue(updatedTask);

      const queryClient = new QueryClient({
        defaultOptions: {
          queries: { retry: false },
          mutations: { retry: false },
        },
      });

      // Set initial data
      queryClient.setQueryData(['tasks', 'detail', 'task-1'], originalTask);

      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
      );

      const { result } = renderHook(() => useUpdateTask(), { wrapper });

      await act(async () => {
        result.current.mutate({
          id: 'task-1',
          data: { title: 'Updated' },
        });
      });

      // Allow mutation's onMutate to run
      await waitFor(() => {
        // Should optimistically update the cache
        const cachedData = queryClient.getQueryData(['tasks', 'detail', 'task-1']);
        expect(cachedData).toEqual(expect.objectContaining({ title: 'Updated' }));
      });

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });
    });

    it('should rollback on error', async () => {
      const originalTask = createMockTask({ id: 'task-1', title: 'Original' });
      const error = new Error('Update failed');

      (taskApi.updateTask as any).mockRejectedValue(error);

      const queryClient = new QueryClient({
        defaultOptions: {
          queries: { retry: false },
          mutations: { retry: false },
        },
      });

      // Set initial data
      queryClient.setQueryData(['tasks', 'detail', 'task-1'], originalTask);

      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
      );

      const { result } = renderHook(() => useUpdateTask(), { wrapper });

      act(() => {
        result.current.mutate({
          id: 'task-1',
          data: { title: 'Failed Update' },
        });
      });

      await waitFor(() => {
        expect(result.current.isError).toBe(true);
      });

      // Should rollback to original data
      const cachedData = queryClient.getQueryData(['tasks', 'detail', 'task-1']);
      expect(cachedData).toEqual(originalTask);
    });

    it('should invalidate relevant queries on success', async () => {
      const updatedTask = createMockTask({ id: 'task-1' });
      (taskApi.updateTask as any).mockResolvedValue(updatedTask);

      const queryClient = new QueryClient({
        defaultOptions: {
          queries: { retry: false },
          mutations: { retry: false },
        },
      });

      const invalidateQueries = vi.spyOn(queryClient, 'invalidateQueries');

      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
      );

      const { result } = renderHook(() => useUpdateTask(), { wrapper });

      act(() => {
        result.current.mutate({
          id: 'task-1',
          data: { title: 'Updated' },
        });
      });

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      // updateTask only invalidates lists, not the detail
      expect(invalidateQueries).toHaveBeenCalledWith({ queryKey: ['tasks', 'list'] });
    });
  });

  describe('useDeleteTask', () => {
    it('should delete task successfully', async () => {
      (taskApi.deleteTask as any).mockResolvedValue({ success: true });

      const { result } = renderHook(() => useDeleteTask(), {
        wrapper: createWrapper(),
      });

      act(() => {
        result.current.mutate('task-1');
      });

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(taskApi.deleteTask).toHaveBeenCalledWith('task-1');
      expect(toast.success).toHaveBeenCalledWith('Task deleted successfully');
    });

    it('should handle deletion error', async () => {
      const error = new Error('Failed to delete');
      (taskApi.deleteTask as any).mockRejectedValue(error);

      const { result } = renderHook(() => useDeleteTask(), {
        wrapper: createWrapper(),
      });

      act(() => {
        result.current.mutate('task-1');
      });

      await waitFor(() => {
        expect(result.current.isError).toBe(true);
      });

      expect(toast.error).toHaveBeenCalledWith('Failed to delete task');
    });

    it('should delete task and invalidate queries', async () => {
      (taskApi.deleteTask as any).mockResolvedValue({ success: true });

      const queryClient = new QueryClient({
        defaultOptions: {
          queries: { retry: false },
          mutations: { retry: false },
        },
      });

      const removeQueries = vi.spyOn(queryClient, 'removeQueries');
      const invalidateQueries = vi.spyOn(queryClient, 'invalidateQueries');

      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
      );

      const { result } = renderHook(() => useDeleteTask(), { wrapper });

      act(() => {
        result.current.mutate('task-1');
      });

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      // Should remove the task from cache and invalidate lists
      expect(removeQueries).toHaveBeenCalledWith({ queryKey: ['tasks', 'detail', 'task-1'] });
      expect(invalidateQueries).toHaveBeenCalledWith({ queryKey: ['tasks', 'list'] });
    });

    it('should invalidate queries on success', async () => {
      (taskApi.deleteTask as any).mockResolvedValue({ success: true });

      const queryClient = new QueryClient({
        defaultOptions: {
          queries: { retry: false },
          mutations: { retry: false },
        },
      });

      const invalidateQueries = vi.spyOn(queryClient, 'invalidateQueries');

      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
      );

      const { result } = renderHook(() => useDeleteTask(), { wrapper });

      act(() => {
        result.current.mutate('task-1');
      });

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(invalidateQueries).toHaveBeenCalledWith({ queryKey: ['tasks', 'list'] });
    });
  });

  describe('useChangeTaskStatus', () => {
    it('should change task status successfully', async () => {
      const updatedTask = createMockTask({ id: 'task-1', status: 'DONE' });
      (taskApi.changeTaskStatus as any).mockResolvedValue(updatedTask);

      const { result } = renderHook(() => useChangeTaskStatus(), {
        wrapper: createWrapper(),
      });

      act(() => {
        result.current.mutate({
          id: 'task-1',
          status: 'DONE',
        });
      });

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(result.current.data).toEqual(updatedTask);
      expect(taskApi.changeTaskStatus).toHaveBeenCalledWith('task-1', 'DONE');
      expect(toast.success).toHaveBeenCalledWith('Task status updated');
    });

    it('should handle status change error', async () => {
      const error = new Error('Failed to change status');
      (taskApi.changeTaskStatus as any).mockRejectedValue(error);

      const { result } = renderHook(() => useChangeTaskStatus(), {
        wrapper: createWrapper(),
      });

      act(() => {
        result.current.mutate({
          id: 'task-1',
          status: 'IN_PROGRESS',
        });
      });

      await waitFor(() => {
        expect(result.current.isError).toBe(true);
      });

      expect(toast.error).toHaveBeenCalledWith('Failed to change task status');
    });

    it('should optimistically update status', async () => {
      const originalTask = createMockTask({ id: 'task-1', status: 'TODO' });
      const updatedTask = { ...originalTask, status: 'IN_PROGRESS' };

      (taskApi.changeTaskStatus as any).mockResolvedValue(updatedTask);

      const queryClient = new QueryClient({
        defaultOptions: {
          queries: { retry: false },
          mutations: { retry: false },
        },
      });

      queryClient.setQueryData(['tasks', 'detail', 'task-1'], originalTask);

      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
      );

      const { result } = renderHook(() => useChangeTaskStatus(), { wrapper });

      await act(async () => {
        result.current.mutate({
          id: 'task-1',
          status: 'IN_PROGRESS',
        });
      });

      // Allow mutation's onMutate to run
      await waitFor(() => {
        // Should optimistically update status
        const cachedData = queryClient.getQueryData<any>(['tasks', 'detail', 'task-1']);
        expect(cachedData?.status).toBe('IN_PROGRESS');
      });

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });
    });
  });
});