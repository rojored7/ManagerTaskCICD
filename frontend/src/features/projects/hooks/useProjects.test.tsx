/**
 * useProjects Hook Tests
 * TDD approach: Tests written FIRST
 */

import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useProjects } from './useProjects';
import { projectService } from '../services/projectService';
import type { Project } from '../types';

// Mock the project service
vi.mock('../services/projectService', () => ({
  projectService: {
    getAll: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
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

describe('useProjects', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('fetching projects', () => {
    it('should fetch projects successfully', async () => {
      const mockProjects = {
        items: [
          {
            id: '1',
            name: 'Test Project',
            userId: 'user-1',
            description: 'Test',
            color: '#3B82F6',
            icon: 'Folder',
            isArchived: false,
            settings: {},
            createdAt: '2024-01-01',
            updatedAt: '2024-01-01',
          } as Project,
        ],
        total: 1,
        page: 1,
        limit: 20,
      };

      vi.mocked(projectService.getAll).mockResolvedValue(mockProjects);

      const { result } = renderHook(() => useProjects(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      expect(result.current.projects).toEqual(mockProjects);
      expect(result.current.error).toBeNull();
      expect(projectService.getAll).toHaveBeenCalled();
    });

    it('should handle fetch errors', async () => {
      const error = new Error('Failed to fetch projects');
      vi.mocked(projectService.getAll).mockRejectedValue(error);

      const { result } = renderHook(() => useProjects(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      expect(result.current.projects).toBeUndefined();
      expect(result.current.error).toBeTruthy();
    });

    it('should show loading state initially', () => {
      vi.mocked(projectService.getAll).mockImplementation(
        () => new Promise(() => {}) // Never resolves
      );

      const { result } = renderHook(() => useProjects(), {
        wrapper: createWrapper(),
      });

      expect(result.current.isLoading).toBe(true);
      expect(result.current.projects).toBeUndefined();
    });
  });

  describe('creating projects', () => {
    it('should create a project successfully', async () => {
      const newProject = {
        name: 'New Project',
        description: 'Test description',
        color: '#3B82F6',
      };

      const createdProject: Project = {
        id: '2',
        userId: 'user-1',
        ...newProject,
        icon: null,
        isArchived: false,
        settings: {},
        createdAt: '2024-01-01',
        updatedAt: '2024-01-01',
      };

      vi.mocked(projectService.create).mockResolvedValue(createdProject);
      vi.mocked(projectService.getAll).mockResolvedValue({
        items: [],
        total: 0,
        page: 1,
        limit: 20,
      });

      const { result } = renderHook(() => useProjects(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      result.current.createProject.mutate(newProject);

      await waitFor(() => {
        expect(result.current.createProject.isSuccess).toBe(true);
      });

      expect(projectService.create).toHaveBeenCalledWith(newProject);
    });

    it('should handle create errors', async () => {
      const newProject = {
        name: 'New Project',
      };

      vi.mocked(projectService.create).mockRejectedValue(new Error('Create failed'));
      vi.mocked(projectService.getAll).mockResolvedValue({
        items: [],
        total: 0,
        page: 1,
        limit: 20,
      });

      const { result } = renderHook(() => useProjects(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      result.current.createProject.mutate(newProject);

      await waitFor(() => {
        expect(result.current.createProject.isError).toBe(true);
      });
    });
  });

  describe('updating projects', () => {
    it('should update a project successfully', async () => {
      const updateData = {
        name: 'Updated Project',
      };

      const updatedProject: Project = {
        id: '1',
        userId: 'user-1',
        name: 'Updated Project',
        description: null,
        color: '#3B82F6',
        icon: null,
        isArchived: false,
        settings: {},
        createdAt: '2024-01-01',
        updatedAt: '2024-01-02',
      };

      vi.mocked(projectService.update).mockResolvedValue(updatedProject);
      vi.mocked(projectService.getAll).mockResolvedValue({
        items: [],
        total: 0,
        page: 1,
        limit: 20,
      });

      const { result } = renderHook(() => useProjects(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      result.current.updateProject.mutate({ id: '1', data: updateData });

      await waitFor(() => {
        expect(result.current.updateProject.isSuccess).toBe(true);
      });

      expect(projectService.update).toHaveBeenCalledWith('1', updateData);
    });
  });

  describe('deleting projects', () => {
    it('should delete a project successfully', async () => {
      vi.mocked(projectService.delete).mockResolvedValue();
      vi.mocked(projectService.getAll).mockResolvedValue({
        items: [],
        total: 0,
        page: 1,
        limit: 20,
      });

      const { result } = renderHook(() => useProjects(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      result.current.deleteProject.mutate('1');

      await waitFor(() => {
        expect(result.current.deleteProject.isSuccess).toBe(true);
      });

      expect(projectService.delete).toHaveBeenCalledWith('1');
    });

    it('should handle delete errors', async () => {
      vi.mocked(projectService.delete).mockRejectedValue(new Error('Delete failed'));
      vi.mocked(projectService.getAll).mockResolvedValue({
        items: [],
        total: 0,
        page: 1,
        limit: 20,
      });

      const { result } = renderHook(() => useProjects(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.isLoading).toBe(false);
      });

      result.current.deleteProject.mutate('1');

      await waitFor(() => {
        expect(result.current.deleteProject.isError).toBe(true);
      });
    });
  });
});
