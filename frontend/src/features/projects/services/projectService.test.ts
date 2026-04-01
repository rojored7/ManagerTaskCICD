/**
 * Project Service Tests
 * TDD approach: Tests written FIRST
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { projectService } from './projectService';
import { apiClient } from '@/services/api';
import type {
  Project,
  CreateProjectDto,
  UpdateProjectDto,
  ViewPreferencesDto,
  ProjectProgress,
  ProjectTemplate,
} from '../types';

// Mock the API client
vi.mock('@/services/api', () => ({
  apiClient: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
  },
}));

describe('projectService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('getAll', () => {
    it('should fetch all projects', async () => {
      const mockProjects = {
        items: [
          {
            id: '1',
            name: 'Project 1',
            userId: 'user-1',
            description: 'Test project',
            color: '#3B82F6',
            icon: 'Folder',
            isArchived: false,
            settings: {},
            createdAt: '2024-01-01',
            updatedAt: '2024-01-01',
          },
        ],
        total: 1,
        page: 1,
        limit: 20,
      };

      vi.mocked(apiClient.get).mockResolvedValue({ data: mockProjects });

      const result = await projectService.getAll();

      expect(apiClient.get).toHaveBeenCalledWith('/projects');
      expect(result).toEqual(mockProjects);
    });

    it('should handle errors when fetching projects', async () => {
      vi.mocked(apiClient.get).mockRejectedValue(new Error('Network error'));

      await expect(projectService.getAll()).rejects.toThrow('Network error');
    });
  });

  describe('getById', () => {
    it('should fetch a project by id', async () => {
      const mockProject: Project = {
        id: '1',
        name: 'Project 1',
        userId: 'user-1',
        description: 'Test project',
        color: '#3B82F6',
        icon: 'Folder',
        isArchived: false,
        settings: {},
        createdAt: '2024-01-01',
        updatedAt: '2024-01-01',
      };

      vi.mocked(apiClient.get).mockResolvedValue({ data: mockProject });

      const result = await projectService.getById('1');

      expect(apiClient.get).toHaveBeenCalledWith('/projects/1');
      expect(result).toEqual(mockProject);
    });

    it('should throw error for non-existent project', async () => {
      vi.mocked(apiClient.get).mockRejectedValue(new Error('Project not found'));

      await expect(projectService.getById('999')).rejects.toThrow('Project not found');
    });
  });

  describe('create', () => {
    it('should create a new project', async () => {
      const createDto: CreateProjectDto = {
        name: 'New Project',
        description: 'Test description',
        color: '#3B82F6',
        icon: 'Folder',
      };

      const mockCreatedProject: Project = {
        id: '1',
        userId: 'user-1',
        ...createDto,
        description: createDto.description || null,
        icon: createDto.icon || null,
        isArchived: false,
        settings: {},
        createdAt: '2024-01-01',
        updatedAt: '2024-01-01',
      };

      vi.mocked(apiClient.post).mockResolvedValue({ data: mockCreatedProject });

      const result = await projectService.create(createDto);

      expect(apiClient.post).toHaveBeenCalledWith('/projects', createDto);
      expect(result).toEqual(mockCreatedProject);
    });

    it('should handle validation errors', async () => {
      const invalidDto: CreateProjectDto = {
        name: '', // Invalid: too short
      };

      vi.mocked(apiClient.post).mockRejectedValue(new Error('Validation failed'));

      await expect(projectService.create(invalidDto)).rejects.toThrow('Validation failed');
    });
  });

  describe('update', () => {
    it('should update a project', async () => {
      const updateDto: UpdateProjectDto = {
        name: 'Updated Project',
        description: 'Updated description',
      };

      const mockUpdatedProject: Project = {
        id: '1',
        userId: 'user-1',
        name: updateDto.name!,
        description: updateDto.description!,
        color: '#3B82F6',
        icon: 'Folder',
        isArchived: false,
        settings: {},
        createdAt: '2024-01-01',
        updatedAt: '2024-01-02',
      };

      vi.mocked(apiClient.put).mockResolvedValue({ data: mockUpdatedProject });

      const result = await projectService.update('1', updateDto);

      expect(apiClient.put).toHaveBeenCalledWith('/projects/1', updateDto);
      expect(result).toEqual(mockUpdatedProject);
    });

    it('should handle update errors', async () => {
      vi.mocked(apiClient.put).mockRejectedValue(new Error('Update failed'));

      await expect(projectService.update('1', { name: 'Test' })).rejects.toThrow('Update failed');
    });
  });

  describe('delete', () => {
    it('should delete a project', async () => {
      vi.mocked(apiClient.delete).mockResolvedValue({ data: {} });

      await projectService.delete('1');

      expect(apiClient.delete).toHaveBeenCalledWith('/projects/1');
    });

    it('should handle delete errors', async () => {
      vi.mocked(apiClient.delete).mockRejectedValue(new Error('Delete failed'));

      await expect(projectService.delete('1')).rejects.toThrow('Delete failed');
    });
  });

  describe('getKanbanView', () => {
    it('should fetch kanban view data', async () => {
      const mockKanbanView = {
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

      vi.mocked(apiClient.get).mockResolvedValue({ data: mockKanbanView });

      const result = await projectService.getKanbanView('1');

      expect(apiClient.get).toHaveBeenCalledWith('/projects/1/views/kanban');
      expect(result).toEqual(mockKanbanView);
    });
  });

  describe('getListView', () => {
    it('should fetch list view data', async () => {
      const mockListView = {
        projectId: '1',
        tasks: [],
        total: 0,
      };

      vi.mocked(apiClient.get).mockResolvedValue({ data: mockListView });

      const result = await projectService.getListView('1');

      expect(apiClient.get).toHaveBeenCalledWith('/projects/1/views/list');
      expect(result).toEqual(mockListView);
    });
  });

  describe('getCalendarView', () => {
    it('should fetch calendar view data', async () => {
      const mockCalendarView = {
        projectId: '1',
        tasks: [],
        unscheduledTasks: [],
      };

      vi.mocked(apiClient.get).mockResolvedValue({ data: mockCalendarView });

      const result = await projectService.getCalendarView('1');

      expect(apiClient.get).toHaveBeenCalledWith('/projects/1/views/calendar');
      expect(result).toEqual(mockCalendarView);
    });
  });

  describe('updateViewPreferences', () => {
    it('should update view preferences', async () => {
      const preferences: ViewPreferencesDto = {
        defaultView: 'kanban',
        sortOrder: 'priority',
        groupBy: 'status',
      };

      const mockUpdatedProject: Project = {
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

      vi.mocked(apiClient.put).mockResolvedValue({ data: mockUpdatedProject });

      const result = await projectService.updateViewPreferences('1', preferences);

      expect(apiClient.put).toHaveBeenCalledWith('/projects/1/views/preferences', preferences);
      expect(result).toEqual(mockUpdatedProject);
    });
  });

  describe('getProgress', () => {
    it('should fetch project progress', async () => {
      const mockProgress: ProjectProgress = {
        projectId: '1',
        totalTasks: 10,
        completedTasks: 7,
        inProgressTasks: 2,
        todoTasks: 1,
        archivedTasks: 0,
        percentage: 70,
      };

      vi.mocked(apiClient.get).mockResolvedValue({ data: mockProgress });

      const result = await projectService.getProgress('1');

      expect(apiClient.get).toHaveBeenCalledWith('/projects/1/progress');
      expect(result).toEqual(mockProgress);
    });
  });

  describe('getTemplates', () => {
    it('should fetch all templates', async () => {
      const mockTemplates: ProjectTemplate[] = [
        {
          id: '1',
          name: 'Software Development',
          description: 'Template for software projects',
          icon: 'Code',
          color: '#3B82F6',
          defaultTasks: [],
        },
      ];

      vi.mocked(apiClient.get).mockResolvedValue({ data: mockTemplates });

      const result = await projectService.getTemplates();

      expect(apiClient.get).toHaveBeenCalledWith('/projects/templates');
      expect(result).toEqual(mockTemplates);
    });
  });

  describe('createFromTemplate', () => {
    it('should create project from template', async () => {
      const mockProject: Project = {
        id: '1',
        userId: 'user-1',
        name: 'New Software Project',
        description: null,
        color: '#3B82F6',
        icon: 'Code',
        isArchived: false,
        settings: {},
        createdAt: '2024-01-01',
        updatedAt: '2024-01-01',
      };

      vi.mocked(apiClient.post).mockResolvedValue({ data: mockProject });

      const result = await projectService.createFromTemplate('template-1', 'New Software Project');

      expect(apiClient.post).toHaveBeenCalledWith('/projects/from-template/template-1', {
        name: 'New Software Project',
      });
      expect(result).toEqual(mockProject);
    });
  });
});
