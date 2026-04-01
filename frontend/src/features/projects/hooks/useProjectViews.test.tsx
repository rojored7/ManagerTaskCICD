/**
 * useProjectViews Hook Tests
 * TDD approach: Tests written FIRST
 */

import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useProjectViews } from './useProjectViews';
import { projectService } from '../services/projectService';
import type { KanbanViewData, ListViewData, CalendarViewData } from '../types';

// Mock the project service
vi.mock('../services/projectService', () => ({
  projectService: {
    getKanbanView: vi.fn(),
    getListView: vi.fn(),
    getCalendarView: vi.fn(),
    updateViewPreferences: vi.fn(),
  },
}));

// Helper to create a wrapper with QueryClient
function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  });
  return ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}

describe('useProjectViews', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('fetching kanban view', () => {
    it('should fetch kanban view data', async () => {
      const mockKanbanView: KanbanViewData = {
        projectId: '1',
        columns: [
          {
            status: 'TODO',
            label: 'To Do',
            tasks: [],
            color: '#gray',
          },
        ],
      };

      vi.mocked(projectService.getKanbanView).mockResolvedValue(mockKanbanView);
      vi.mocked(projectService.getListView).mockResolvedValue({
        projectId: '1',
        tasks: [],
        total: 0,
      });
      vi.mocked(projectService.getCalendarView).mockResolvedValue({
        projectId: '1',
        tasks: [],
        unscheduledTasks: [],
      });

      const { result } = renderHook(() => useProjectViews('1'), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      expect(result.current.kanbanView).toEqual(mockKanbanView);
      expect(projectService.getKanbanView).toHaveBeenCalledWith('1');
    });
  });

  describe('fetching list view', () => {
    it('should fetch list view data', async () => {
      const mockListView: ListViewData = {
        projectId: '1',
        tasks: [
          {
            id: '1',
            title: 'Task 1',
            status: 'TODO',
            priority: 'HIGH',
            dueDate: null,
            tags: [],
            assignedTo: null,
            estimatedHours: null,
            completedAt: null,
          },
        ],
        total: 1,
      };

      vi.mocked(projectService.getListView).mockResolvedValue(mockListView);
      vi.mocked(projectService.getKanbanView).mockResolvedValue({
        projectId: '1',
        columns: [],
      });
      vi.mocked(projectService.getCalendarView).mockResolvedValue({
        projectId: '1',
        tasks: [],
        unscheduledTasks: [],
      });

      const { result } = renderHook(() => useProjectViews('1'), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      expect(result.current.listView).toEqual(mockListView);
      expect(projectService.getListView).toHaveBeenCalledWith('1');
    });
  });

  describe('fetching calendar view', () => {
    it('should fetch calendar view data', async () => {
      const mockCalendarView: CalendarViewData = {
        projectId: '1',
        tasks: [
          {
            id: '1',
            title: 'Task 1',
            dueDate: '2024-01-15',
            priority: 'HIGH',
            status: 'TODO',
          },
        ],
        unscheduledTasks: [],
      };

      vi.mocked(projectService.getCalendarView).mockResolvedValue(mockCalendarView);
      vi.mocked(projectService.getKanbanView).mockResolvedValue({
        projectId: '1',
        columns: [],
      });
      vi.mocked(projectService.getListView).mockResolvedValue({
        projectId: '1',
        tasks: [],
        total: 0,
      });

      const { result } = renderHook(() => useProjectViews('1'), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      expect(result.current.calendarView).toEqual(mockCalendarView);
      expect(projectService.getCalendarView).toHaveBeenCalledWith('1');
    });
  });

  describe('updating view preferences', () => {
    it('should update preferences successfully', async () => {
      const preferences = {
        defaultView: 'kanban' as const,
        sortOrder: 'priority' as const,
      };

      const mockUpdatedProject = {
        id: '1',
        userId: 'user-1',
        name: 'Project 1',
        description: null,
        color: '#3B82F6',
        icon: null,
        isArchived: false,
        settings: preferences,
        createdAt: '2024-01-01',
        updatedAt: '2024-01-02',
      };

      vi.mocked(projectService.updateViewPreferences).mockResolvedValue(mockUpdatedProject);
      vi.mocked(projectService.getKanbanView).mockResolvedValue({
        projectId: '1',
        columns: [],
      });
      vi.mocked(projectService.getListView).mockResolvedValue({
        projectId: '1',
        tasks: [],
        total: 0,
      });
      vi.mocked(projectService.getCalendarView).mockResolvedValue({
        projectId: '1',
        tasks: [],
        unscheduledTasks: [],
      });

      const { result } = renderHook(() => useProjectViews('1'), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      result.current.updatePreferences.mutate(preferences);

      await waitFor(() => {
        expect(result.current.updatePreferences.isSuccess).toBe(true);
      });

      expect(projectService.updateViewPreferences).toHaveBeenCalledWith('1', preferences);
    });
  });

  describe('loading states', () => {
    it('should show loading state while fetching', () => {
      vi.mocked(projectService.getKanbanView).mockImplementation(
        () => new Promise(() => {}) // Never resolves
      );
      vi.mocked(projectService.getListView).mockImplementation(
        () => new Promise(() => {})
      );
      vi.mocked(projectService.getCalendarView).mockImplementation(
        () => new Promise(() => {})
      );

      const { result } = renderHook(() => useProjectViews('1'), {
        wrapper: createWrapper(),
      });

      expect(result.current.isLoading).toBe(true);
      expect(result.current.kanbanView).toBeUndefined();
      expect(result.current.listView).toBeUndefined();
      expect(result.current.calendarView).toBeUndefined();
    });
  });

  describe('disabled when no projectId', () => {
    it('should not fetch when projectId is undefined', () => {
      const { result } = renderHook(() => useProjectViews(undefined), {
        wrapper: createWrapper(),
      });

      expect(projectService.getKanbanView).not.toHaveBeenCalled();
      expect(projectService.getListView).not.toHaveBeenCalled();
      expect(projectService.getCalendarView).not.toHaveBeenCalled();
      expect(result.current.isLoading).toBe(false);
    });
  });
});
