/**
 * Task Query Hooks
 * React Query hooks for fetching task data
 */

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { taskApi } from '../api/taskApi';
import type { TaskFilters } from '../types/task.types';

// Query key factory for consistent key generation
export const TASK_QUERY_KEYS = {
  all: ['tasks'] as const,
  lists: () => [...TASK_QUERY_KEYS.all, 'list'] as const,
  list: (filters: TaskFilters) => [...TASK_QUERY_KEYS.lists(), filters] as const,
  details: () => [...TASK_QUERY_KEYS.all, 'detail'] as const,
  detail: (id: string) => [...TASK_QUERY_KEYS.details(), id] as const,
  subtasks: (id: string) => [...TASK_QUERY_KEYS.detail(id), 'subtasks'] as const,
  comments: (id: string) => [...TASK_QUERY_KEYS.detail(id), 'comments'] as const,
  attachments: (id: string) => [...TASK_QUERY_KEYS.detail(id), 'attachments'] as const,
  search: (query: string) => [...TASK_QUERY_KEYS.all, 'search', query] as const,
  stats: () => [...TASK_QUERY_KEYS.all, 'stats'] as const,
};

/**
 * Hook to fetch paginated tasks with filters
 */
export function useTasks(filters?: TaskFilters) {
  return useQuery({
    queryKey: TASK_QUERY_KEYS.list(filters || {}),
    queryFn: () => taskApi.getTasks(filters),
    staleTime: 1000 * 60, // 1 minute
    gcTime: 1000 * 60 * 5, // 5 minutes (formerly cacheTime)
  });
}

/**
 * Hook to fetch a single task by ID
 */
export function useTask(id: string | undefined) {
  return useQuery({
    queryKey: TASK_QUERY_KEYS.detail(id!),
    queryFn: () => taskApi.getTaskById(id!),
    enabled: !!id,
    staleTime: 1000 * 60, // 1 minute
  });
}

/**
 * Hook to fetch subtasks of a task
 */
export function useSubtasks(parentId: string | undefined) {
  return useQuery({
    queryKey: TASK_QUERY_KEYS.subtasks(parentId!),
    queryFn: () => taskApi.getSubtasks(parentId!),
    enabled: !!parentId,
    staleTime: 1000 * 60, // 1 minute
  });
}

/**
 * Hook to search tasks with full-text search
 */
export function useTaskSearch(query: string) {
  return useQuery({
    queryKey: TASK_QUERY_KEYS.search(query),
    queryFn: () => taskApi.searchTasks(query),
    enabled: query.length >= 2, // Only search with 2+ characters
    staleTime: 1000 * 30, // 30 seconds
    gcTime: 1000 * 60 * 2, // 2 minutes
  });
}

/**
 * Hook to fetch task comments
 */
export function useTaskComments(taskId: string | undefined) {
  return useQuery({
    queryKey: TASK_QUERY_KEYS.comments(taskId!),
    queryFn: () => taskApi.getComments(taskId!),
    enabled: !!taskId,
    staleTime: 1000 * 30, // 30 seconds - comments update frequently
    refetchInterval: 1000 * 30, // Auto-refresh every 30 seconds
  });
}

/**
 * Hook to fetch task attachments
 */
export function useTaskAttachments(taskId: string | undefined) {
  return useQuery({
    queryKey: TASK_QUERY_KEYS.attachments(taskId!),
    queryFn: () => taskApi.getAttachments(taskId!),
    enabled: !!taskId,
    staleTime: 1000 * 60 * 2, // 2 minutes
  });
}

/**
 * Hook to fetch task statistics
 */
export function useTaskStats() {
  return useQuery({
    queryKey: TASK_QUERY_KEYS.stats(),
    queryFn: () => taskApi.getTaskStats(),
    staleTime: 1000 * 60, // 1 minute
    refetchInterval: 1000 * 60 * 2, // Auto-refresh every 2 minutes
  });
}

/**
 * Hook to prefetch task data
 */
export function usePrefetchTask() {
  const queryClient = useQueryClient();

  return (id: string) => {
    queryClient.prefetchQuery({
      queryKey: TASK_QUERY_KEYS.detail(id),
      queryFn: () => taskApi.getTaskById(id),
      staleTime: 1000 * 60, // 1 minute
    });
  };
}

/**
 * Hook to invalidate task queries
 */
export function useInvalidateTaskQueries() {
  const queryClient = useQueryClient();

  return {
    invalidateAll: () => {
      queryClient.invalidateQueries({ queryKey: TASK_QUERY_KEYS.all });
    },
    invalidateList: () => {
      queryClient.invalidateQueries({ queryKey: TASK_QUERY_KEYS.lists() });
    },
    invalidateDetail: (id: string) => {
      queryClient.invalidateQueries({ queryKey: TASK_QUERY_KEYS.detail(id) });
    },
    invalidateStats: () => {
      queryClient.invalidateQueries({ queryKey: TASK_QUERY_KEYS.stats() });
    },
  };
}