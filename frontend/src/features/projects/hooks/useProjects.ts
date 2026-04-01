/**
 * useProjects Hook
 * React Query hook for managing projects
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { projectService } from '../services/projectService';
import type { CreateProjectDto, UpdateProjectDto } from '../types';

// Query key factory for consistent key generation
export const PROJECT_QUERY_KEYS = {
  all: ['projects'] as const,
  lists: () => [...PROJECT_QUERY_KEYS.all, 'list'] as const,
  details: () => [...PROJECT_QUERY_KEYS.all, 'detail'] as const,
  detail: (id: string) => [...PROJECT_QUERY_KEYS.details(), id] as const,
  progress: (id: string) => [...PROJECT_QUERY_KEYS.detail(id), 'progress'] as const,
  views: (id: string) => [...PROJECT_QUERY_KEYS.detail(id), 'views'] as const,
  kanban: (id: string) => [...PROJECT_QUERY_KEYS.views(id), 'kanban'] as const,
  list: (id: string) => [...PROJECT_QUERY_KEYS.views(id), 'list'] as const,
  calendar: (id: string) => [...PROJECT_QUERY_KEYS.views(id), 'calendar'] as const,
  templates: () => [...PROJECT_QUERY_KEYS.all, 'templates'] as const,
};

/**
 * Hook to fetch and manage projects
 */
export function useProjects() {
  const queryClient = useQueryClient();

  const { data: projects, isLoading, error } = useQuery({
    queryKey: PROJECT_QUERY_KEYS.lists(),
    queryFn: () => projectService.getAll(),
    staleTime: 1000 * 60, // 1 minute
    gcTime: 1000 * 60 * 5, // 5 minutes
  });

  const createProject = useMutation({
    mutationFn: (data: CreateProjectDto) => projectService.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PROJECT_QUERY_KEYS.lists() });
    },
  });

  const updateProject = useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateProjectDto }) =>
      projectService.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PROJECT_QUERY_KEYS.lists() });
      queryClient.invalidateQueries({ queryKey: PROJECT_QUERY_KEYS.details() });
    },
  });

  const deleteProject = useMutation({
    mutationFn: (id: string) => projectService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PROJECT_QUERY_KEYS.lists() });
    },
  });

  return {
    projects,
    isLoading,
    error,
    createProject,
    updateProject,
    deleteProject,
  };
}

/**
 * Hook to fetch a single project by ID
 */
export function useProject(id: string | undefined) {
  return useQuery({
    queryKey: PROJECT_QUERY_KEYS.detail(id!),
    queryFn: () => projectService.getById(id!),
    enabled: !!id,
    staleTime: 1000 * 60, // 1 minute
  });
}

/**
 * Hook to fetch project progress
 */
export function useProjectProgress(id: string | undefined) {
  return useQuery({
    queryKey: PROJECT_QUERY_KEYS.progress(id!),
    queryFn: () => projectService.getProgress(id!),
    enabled: !!id,
    staleTime: 1000 * 30, // 30 seconds
    refetchInterval: 1000 * 60, // Auto-refresh every minute
  });
}

/**
 * Hook to fetch project templates
 */
export function useProjectTemplates() {
  return useQuery({
    queryKey: PROJECT_QUERY_KEYS.templates(),
    queryFn: () => projectService.getTemplates(),
    staleTime: 1000 * 60 * 10, // 10 minutes (templates don't change often)
  });
}

/**
 * Hook to create project from template
 */
export function useCreateFromTemplate() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ templateId, name }: { templateId: string; name: string }) =>
      projectService.createFromTemplate(templateId, name),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PROJECT_QUERY_KEYS.lists() });
    },
  });
}
