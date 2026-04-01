/**
 * useProjectViews Hook
 * React Query hook for managing project views (kanban, list, calendar)
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { projectService } from '../services/projectService';
import { PROJECT_QUERY_KEYS } from './useProjects';
import type { ViewPreferencesDto } from '../types';

/**
 * Hook to fetch and manage project views
 */
export function useProjectViews(projectId: string | undefined) {
  const queryClient = useQueryClient();

  const getKanbanView = useQuery({
    queryKey: PROJECT_QUERY_KEYS.kanban(projectId!),
    queryFn: () => projectService.getKanbanView(projectId!),
    enabled: !!projectId,
    staleTime: 1000 * 30, // 30 seconds
  });

  const getListView = useQuery({
    queryKey: PROJECT_QUERY_KEYS.list(projectId!),
    queryFn: () => projectService.getListView(projectId!),
    enabled: !!projectId,
    staleTime: 1000 * 30, // 30 seconds
  });

  const getCalendarView = useQuery({
    queryKey: PROJECT_QUERY_KEYS.calendar(projectId!),
    queryFn: () => projectService.getCalendarView(projectId!),
    enabled: !!projectId,
    staleTime: 1000 * 30, // 30 seconds
  });

  const updatePreferences = useMutation({
    mutationFn: (prefs: ViewPreferencesDto) =>
      projectService.updateViewPreferences(projectId!, prefs),
    onSuccess: () => {
      // Invalidate all view queries for this project
      queryClient.invalidateQueries({ queryKey: PROJECT_QUERY_KEYS.views(projectId!) });
      queryClient.invalidateQueries({ queryKey: PROJECT_QUERY_KEYS.detail(projectId!) });
    },
  });

  return {
    kanbanView: getKanbanView.data,
    listView: getListView.data,
    calendarView: getCalendarView.data,
    isLoading: getKanbanView.isLoading || getListView.isLoading || getCalendarView.isLoading,
    error: getKanbanView.error || getListView.error || getCalendarView.error,
    updatePreferences,
    refetchKanban: getKanbanView.refetch,
    refetchList: getListView.refetch,
    refetchCalendar: getCalendarView.refetch,
  };
}
