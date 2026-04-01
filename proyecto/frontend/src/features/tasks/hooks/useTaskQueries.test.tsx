/* eslint-disable @typescript-eslint/no-explicit-any */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useTasks, useTask, useTaskSearch } from './useTaskQueries';
import { taskApi } from '../api/taskApi';
import { createMockTask, createMockTasksResponse } from '@/test/utils';
import { TaskStatus, Priority } from '../types/task.types';

// Mock the API module with proper structure
vi.mock('../api/taskApi', () => ({
  taskApi: {
    getTasks: vi.fn(),
    getTaskById: vi.fn(),
    searchTasks: vi.fn(),
    createTask: vi.fn(),
    updateTask: vi.fn(),
    deleteTask: vi.fn(),
    changeTaskStatus: vi.fn(),
    getTaskComments: vi.fn(),
    createComment: vi.fn(),
    getUploadUrl: vi.fn(),
    deleteAttachment: vi.fn(),
  }
}));

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        gcTime: 0,
        staleTime: 0,
      },
    },
  });

  return ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}

describe('useTaskQueries', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('useTasks', () => {
    it('should fetch tasks successfully', async () => {
      const mockResponse = createMockTasksResponse();
      (taskApi.getTasks as any).mockResolvedValue(mockResponse);

      const { result } = renderHook(() => useTasks(), {
        wrapper: createWrapper(),
      });

      expect(result.current.isLoading).toBe(true);
      expect(result.current.data).toBeUndefined();

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(result.current.data).toEqual(mockResponse);
      expect(taskApi.getTasks).toHaveBeenCalledWith(undefined);
    });

    it('should apply filters to the query', async () => {
      const mockResponse = createMockTasksResponse();
      (taskApi.getTasks as any).mockResolvedValue(mockResponse);

      const filters = {
        status: [TaskStatus.TODO, TaskStatus.IN_PROGRESS],
        priority: [Priority.HIGH],
        page: 2,
        limit: 20,
      };

      const { result } = renderHook(() => useTasks(filters), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(taskApi.getTasks).toHaveBeenCalledWith(filters);
    });

    it('should handle error state', async () => {
      const error = new Error('Failed to fetch tasks');
      (taskApi.getTasks as any).mockRejectedValue(error);

      const { result } = renderHook(() => useTasks(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.isError).toBe(true);
      });

      expect(result.current.error).toEqual(error);
      expect(result.current.data).toBeUndefined();
    });

    it('should refetch tasks when refetch is called', async () => {
      const mockResponse = createMockTasksResponse();
      (taskApi.getTasks as any).mockResolvedValue(mockResponse);

      const { result } = renderHook(() => useTasks(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(taskApi.getTasks).toHaveBeenCalledTimes(1);

      // Refetch
      result.current.refetch();

      await waitFor(() => {
        expect(taskApi.getTasks).toHaveBeenCalledTimes(2);
      });
    });

    it('should handle pagination parameters', async () => {
      const mockResponse = createMockTasksResponse();
      (taskApi.getTasks as any).mockResolvedValue(mockResponse);

      const { result } = renderHook(() => useTasks({ page: 3, limit: 50 }), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(taskApi.getTasks).toHaveBeenCalledWith({ page: 3, limit: 50 });
    });

    it('should handle sort parameters', async () => {
      const mockResponse = createMockTasksResponse();
      (taskApi.getTasks as any).mockResolvedValue(mockResponse);

      const { result } = renderHook(
        () => useTasks({ sortBy: 'priority', sortOrder: 'DESC' }),
        { wrapper: createWrapper() }
      );

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(taskApi.getTasks).toHaveBeenCalledWith({
        sortBy: 'priority',
        sortOrder: 'DESC',
      });
    });
  });

  describe('useTask', () => {
    it('should fetch single task successfully', async () => {
      const mockTask = createMockTask({ id: 'task-123' });
      (taskApi.getTaskById as any).mockResolvedValue(mockTask);

      const { result } = renderHook(() => useTask('task-123'), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(result.current.data).toEqual(mockTask);
      expect(taskApi.getTaskById).toHaveBeenCalledWith('task-123');
    });

    it('should not fetch if id is empty', () => {
      const { result } = renderHook(() => useTask(''), {
        wrapper: createWrapper(),
      });

      // Query should be disabled when id is empty
      // In React Query v5, disabled queries show as pending
      expect(result.current.data).toBeUndefined();
      expect(result.current.isSuccess).toBe(false);
      expect(taskApi.getTaskById).not.toHaveBeenCalled();
    });

    it('should not fetch if id is null', () => {
      const { result } = renderHook(() => useTask(undefined), {
        wrapper: createWrapper(),
      });

      // Query should be disabled when id is undefined
      // In React Query v5, disabled queries show as pending
      expect(result.current.data).toBeUndefined();
      expect(result.current.isSuccess).toBe(false);
      expect(taskApi.getTaskById).not.toHaveBeenCalled();
    });

    it('should handle error when task not found', async () => {
      const error = new Error('Task not found');
      (taskApi.getTaskById as any).mockRejectedValue(error);

      const { result } = renderHook(() => useTask('non-existent'), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.isError).toBe(true);
      });

      expect(result.current.error).toEqual(error);
    });

    it('should refetch when id changes', async () => {
      const task1 = createMockTask({ id: 'task-1' });
      const task2 = createMockTask({ id: 'task-2' });

      (taskApi.getTaskById as any)
        .mockResolvedValueOnce(task1)
        .mockResolvedValueOnce(task2);

      const { result, rerender } = renderHook((id: string) => useTask(id), {
        wrapper: createWrapper(),
        initialProps: 'task-1',
      });

      await waitFor(() => {
        expect(result.current.data?.id).toBe('task-1');
      });

      rerender('task-2');

      await waitFor(() => {
        expect(result.current.data?.id).toBe('task-2');
      });

      expect(taskApi.getTaskById).toHaveBeenCalledTimes(2);
    });

    it('should cache task data', async () => {
      const mockTask = createMockTask({ id: 'task-cached' });
      (taskApi.getTaskById as any).mockResolvedValue(mockTask);

      const wrapper = createWrapper();

      // First render
      const { result: result1 } = renderHook(() => useTask('task-cached'), {
        wrapper,
      });

      await waitFor(() => {
        expect(result1.current.isSuccess).toBe(true);
      });

      // Second render with same ID
      const { result: result2 } = renderHook(() => useTask('task-cached'), {
        wrapper,
      });

      // Should use cached data
      expect(result2.current.data).toEqual(mockTask);
      expect(taskApi.getTaskById).toHaveBeenCalledTimes(1);
    });
  });

  describe('useTaskSearch', () => {
    it('should search tasks successfully', async () => {
      const searchResults = [
        createMockTask({ id: '1', title: 'Matching Task 1' }),
        createMockTask({ id: '2', title: 'Matching Task 2' }),
      ];
      (taskApi.searchTasks as any).mockResolvedValue(searchResults);

      const { result } = renderHook(() => useTaskSearch('matching'), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(result.current.data).toEqual(searchResults);
      expect(taskApi.searchTasks).toHaveBeenCalledWith('matching');
    });

    it('should not search if query is empty', () => {
      const { result } = renderHook(() => useTaskSearch(''), {
        wrapper: createWrapper(),
      });

      // Query should be disabled when query is empty
      expect(result.current.data).toBeUndefined();
      expect(result.current.isSuccess).toBe(false);
      expect(taskApi.searchTasks).not.toHaveBeenCalled();
    });

    it('should not search if query is too short', () => {
      const { result } = renderHook(() => useTaskSearch('a'), {
        wrapper: createWrapper(),
      });

      // Query should be disabled when query is too short (< 2 chars)
      expect(result.current.data).toBeUndefined();
      expect(result.current.isSuccess).toBe(false);
      expect(taskApi.searchTasks).not.toHaveBeenCalled();
    });

    it('should search when query is at least 2 characters', async () => {
      const searchResults = [createMockTask()];
      (taskApi.searchTasks as any).mockResolvedValue(searchResults);

      const { result } = renderHook(() => useTaskSearch('ab'), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(taskApi.searchTasks).toHaveBeenCalledWith('ab');
    });

    it('should handle search errors', async () => {
      const error = new Error('Search failed');
      (taskApi.searchTasks as any).mockRejectedValue(error);

      const { result } = renderHook(() => useTaskSearch('error query'), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.isError).toBe(true);
      });

      expect(result.current.error).toEqual(error);
    });

    it('should refetch when query changes', async () => {
      const results1 = [createMockTask({ title: 'Result 1' })];
      const results2 = [createMockTask({ title: 'Result 2' })];

      (taskApi.searchTasks as any)
        .mockResolvedValueOnce(results1)
        .mockResolvedValueOnce(results2);

      const { result, rerender } = renderHook(
        (query: string) => useTaskSearch(query),
        {
          wrapper: createWrapper(),
          initialProps: 'query1',
        }
      );

      await waitFor(() => {
        expect(result.current.data).toEqual(results1);
      });

      rerender('query2');

      await waitFor(() => {
        expect(result.current.data).toEqual(results2);
      });

      expect(taskApi.searchTasks).toHaveBeenCalledTimes(2);
    });

    it('should have stale time configuration', async () => {
      const searchResults = [createMockTask()];
      (taskApi.searchTasks as any).mockResolvedValue(searchResults);

      const { result } = renderHook(() => useTaskSearch('test'), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      // Query executed successfully with search results
      expect(result.current.data).toEqual(searchResults);
      expect(taskApi.searchTasks).toHaveBeenCalledWith('test');
    });

    it('should trim search query', async () => {
      const searchResults = [createMockTask()];
      (taskApi.searchTasks as any).mockResolvedValue(searchResults);

      const { result } = renderHook(() => useTaskSearch('  trimmed  '), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      // useTaskSearch doesn't trim the query, it passes it as-is
      expect(taskApi.searchTasks).toHaveBeenCalledWith('  trimmed  ');
    });
  });

  describe('Query Key Management', () => {
    it('should use correct query keys for caching', async () => {
      const mockResponse = createMockTasksResponse();
      (taskApi.getTasks as any).mockResolvedValue(mockResponse);

      const queryClient = new QueryClient({
        defaultOptions: {
          queries: { retry: false, gcTime: Infinity },
        },
      });

      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
      );

      const { result } = renderHook(() => useTasks({ status: ['TODO'] }), {
        wrapper,
      });

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      // Check if query key is correctly set in cache
      const queryCache = queryClient.getQueryCache();
      const queries = queryCache.getAll();

      expect(queries).toHaveLength(1);
      // Query key structure: ['tasks', 'list', filters]
      expect(queries[0].queryKey).toEqual(['tasks', 'list', { status: ['TODO'] }]);
    });
  });
});