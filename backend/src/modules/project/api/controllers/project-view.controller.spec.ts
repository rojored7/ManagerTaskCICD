import { Test, TestingModule } from '@nestjs/testing';
import { ProjectViewController } from './project-view.controller';
import { ProjectViewService } from '../../application/services/project-view.service';
import { JwtAuthGuard } from '../../../auth/api/guards/jwt-auth.guard';
import { ProjectOwnershipGuard } from '../guards/project-ownership.guard';
import { ViewPreferencesApiDto } from '../dto/view-preferences-api.dto';
import { NotFoundException } from '@nestjs/common';
import type { AuthenticatedUser } from '../../../auth/api/decorators/current-user.decorator';

describe('ProjectViewController', () => {
  let controller: ProjectViewController;
  let projectViewService: jest.Mocked<ProjectViewService>;

  const mockUser: AuthenticatedUser = {
    id: 'user-123',
    userId: 'user-123',
  };

  const mockKanbanView = {
    projectId: 'project-123',
    viewType: 'kanban' as const,
    columns: [
      {
        id: 'todo',
        title: 'To Do',
        taskIds: ['task-1', 'task-2'],
      },
      {
        id: 'in-progress',
        title: 'In Progress',
        taskIds: ['task-3'],
      },
      {
        id: 'done',
        title: 'Done',
        taskIds: ['task-4', 'task-5'],
      },
    ],
    sortOrder: 'priority' as const,
    groupBy: 'status' as const,
  };

  const mockListView = {
    projectId: 'project-123',
    viewType: 'list' as const,
    tasks: [
      { id: 'task-1', title: 'Task 1', status: 'TODO' },
      { id: 'task-2', title: 'Task 2', status: 'TODO' },
      { id: 'task-3', title: 'Task 3', status: 'IN_PROGRESS' },
    ],
    sortOrder: 'createdAt' as const,
    groupBy: 'none' as const,
    filters: {
      showCompletedTasks: false,
      showSubtasks: true,
    },
  };

  const mockCalendarView = {
    projectId: 'project-123',
    viewType: 'calendar' as const,
    events: [
      {
        id: 'task-1',
        title: 'Task 1',
        start: '2024-01-15',
        end: '2024-01-15',
        allDay: true,
        color: '#FF5733',
      },
      {
        id: 'task-2',
        title: 'Task 2',
        start: '2024-01-20',
        end: '2024-01-21',
        allDay: false,
        color: '#33FF57',
      },
    ],
    currentMonth: '2024-01',
    filters: {
      showCompletedTasks: true,
      showSubtasks: false,
    },
  };

  beforeEach(async () => {
    projectViewService = {
      getKanbanView: jest.fn(),
      getListView: jest.fn(),
      getCalendarView: jest.fn(),
      updateViewPreferences: jest.fn(),
      getViewPreferences: jest.fn(),
      updateKanbanColumn: jest.fn(),
      moveTaskInKanban: jest.fn(),
    } as any;

    const module: TestingModule = await Test.createTestingModule({
      controllers: [ProjectViewController],
      providers: [
        { provide: ProjectViewService, useValue: projectViewService },
      ],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: () => true })
      .overrideGuard(ProjectOwnershipGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get<ProjectViewController>(ProjectViewController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('getKanbanView', () => {
    it('should return kanban view for project', async () => {
      projectViewService.getKanbanView.mockResolvedValue(mockKanbanView);

      const result = await controller.getKanbanView(mockUser, 'project-123');

      expect(result).toEqual(mockKanbanView);
      expect(projectViewService.getKanbanView).toHaveBeenCalledWith(
        'project-123',
        'user-123',
      );
    });

    it('should throw NotFoundException when project not found', async () => {
      projectViewService.getKanbanView.mockRejectedValue(
        new NotFoundException('Project not found'),
      );

      await expect(
        controller.getKanbanView(mockUser, 'invalid-id'),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('getListView', () => {
    it('should return list view for project', async () => {
      projectViewService.getListView.mockResolvedValue(mockListView);

      const result = await controller.getListView(mockUser, 'project-123');

      expect(result).toEqual(mockListView);
      expect(projectViewService.getListView).toHaveBeenCalledWith(
        'project-123',
        'user-123',
      );
    });

    it('should throw NotFoundException when project not found', async () => {
      projectViewService.getListView.mockRejectedValue(
        new NotFoundException('Project not found'),
      );

      await expect(
        controller.getListView(mockUser, 'invalid-id'),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('getCalendarView', () => {
    it('should return calendar view for project', async () => {
      projectViewService.getCalendarView.mockResolvedValue(mockCalendarView);

      const result = await controller.getCalendarView(mockUser, 'project-123');

      expect(result).toEqual(mockCalendarView);
      expect(projectViewService.getCalendarView).toHaveBeenCalledWith(
        'project-123',
        'user-123',
      );
    });

    it('should throw NotFoundException when project not found', async () => {
      projectViewService.getCalendarView.mockRejectedValue(
        new NotFoundException('Project not found'),
      );

      await expect(
        controller.getCalendarView(mockUser, 'invalid-id'),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('updateViewPreferences', () => {
    it('should update view preferences successfully', async () => {
      const dto: ViewPreferencesApiDto = {
        viewType: 'kanban',
        sortOrder: 'priority',
        groupBy: 'status',
        showCompletedTasks: false,
      };

      const updatedPreferences = {
        projectId: 'project-123',
        ...dto,
      };

      projectViewService.updateViewPreferences.mockResolvedValue(
        updatedPreferences,
      );

      const result = await controller.updateViewPreferences(
        mockUser,
        'project-123',
        dto,
      );

      expect(result).toEqual(updatedPreferences);
      expect(projectViewService.updateViewPreferences).toHaveBeenCalledWith(
        'project-123',
        'user-123',
        dto,
      );
    });

    it('should throw NotFoundException when updating preferences for non-existent project', async () => {
      const dto: ViewPreferencesApiDto = {
        viewType: 'list',
        sortOrder: 'createdAt',
      };

      projectViewService.updateViewPreferences.mockRejectedValue(
        new NotFoundException('Project not found'),
      );

      await expect(
        controller.updateViewPreferences(mockUser, 'invalid-id', dto),
      ).rejects.toThrow(NotFoundException);
    });

    it('should update partial preferences', async () => {
      const dto: ViewPreferencesApiDto = {
        showCompletedTasks: true,
      };

      const updatedPreferences = {
        projectId: 'project-123',
        viewType: 'kanban',
        sortOrder: 'priority',
        groupBy: 'status',
        showCompletedTasks: true,
      };

      projectViewService.updateViewPreferences.mockResolvedValue(
        updatedPreferences,
      );

      const result = await controller.updateViewPreferences(
        mockUser,
        'project-123',
        dto,
      );

      expect(result).toEqual(updatedPreferences);
      expect(projectViewService.updateViewPreferences).toHaveBeenCalledWith(
        'project-123',
        'user-123',
        dto,
      );
    });
  });
});
