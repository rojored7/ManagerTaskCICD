import { Test, TestingModule } from '@nestjs/testing';
import { ExecutionContext } from '@nestjs/common';
import { ProjectOwnershipGuard } from './project-ownership.guard';
import { ProjectService } from '../../application/services/project.service';
import { ForbiddenException, NotFoundException } from '@nestjs/common';

describe('ProjectOwnershipGuard', () => {
  let guard: ProjectOwnershipGuard;
  let projectService: jest.Mocked<ProjectService>;

  const mockExecutionContext = (user?: any, params?: any): ExecutionContext =>
    ({
      switchToHttp: () => ({
        getRequest: () => ({
          user,
          params,
        }),
      }),
    }) as ExecutionContext;

  const mockProject = {
    id: 'project-123',
    name: 'Test Project',
    userId: 'user-123',
    description: 'Test Description',
    color: '#FF5733',
    icon: 'folder',
    isArchived: false,
    createdAt: new Date(),
    updatedAt: new Date(),
    settings: {
      defaultView: 'kanban' as const,
      sortOrder: 'priority' as const,
      groupBy: 'status' as const,
      showCompletedTasks: true,
      showSubtasks: true,
      theme: 'light' as const,
    },
    stats: {
      totalTasks: 10,
      completedTasks: 5,
      overdueCount: 2,
      taskCounts: {
        TODO: 3,
        IN_PROGRESS: 2,
        DONE: 5,
        CANCELLED: 0,
      },
    },
  };

  beforeEach(async () => {
    projectService = {
      create: jest.fn(),
      findById: jest.fn(),
      findByUserId: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      archive: jest.fn(),
      unarchive: jest.fn(),
      createFromTemplate: jest.fn(),
      getProjectWithStats: jest.fn(),
    } as any;

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProjectOwnershipGuard,
        { provide: ProjectService, useValue: projectService },
      ],
    }).compile();

    guard = module.get<ProjectOwnershipGuard>(ProjectOwnershipGuard);
  });

  it('should be defined', () => {
    expect(guard).toBeDefined();
  });

  describe('canActivate', () => {
    it('should throw ForbiddenException when user is not authenticated', async () => {
      const context = mockExecutionContext(null, { id: 'project-123' });

      await expect(guard.canActivate(context)).rejects.toThrow(
        ForbiddenException,
      );
      await expect(guard.canActivate(context)).rejects.toThrow(
        'User not authenticated',
      );
    });

    it('should return true when no params are provided', async () => {
      const context = mockExecutionContext({ id: 'user-123' }, null);

      const result = await guard.canActivate(context);

      expect(result).toBe(true);
      expect(projectService.findById).not.toHaveBeenCalled();
    });

    it('should return true when params exist but no project id', async () => {
      const context = mockExecutionContext(
        { id: 'user-123' },
        { someParam: 'value' },
      );

      const result = await guard.canActivate(context);

      expect(result).toBe(true);
      expect(projectService.findById).not.toHaveBeenCalled();
    });

    it('should return true when project id is empty string', async () => {
      const context = mockExecutionContext({ id: 'user-123' }, { id: '' });

      const result = await guard.canActivate(context);

      expect(result).toBe(true);
      expect(projectService.findById).not.toHaveBeenCalled();
    });

    it('should allow access when project belongs to user', async () => {
      const context = mockExecutionContext(
        { id: 'user-123' },
        { id: 'project-123' },
      );

      projectService.findById.mockResolvedValue(mockProject);

      const result = await guard.canActivate(context);

      expect(result).toBe(true);
      expect(projectService.findById).toHaveBeenCalledWith(
        'project-123',
        'user-123',
      );
    });

    it('should support projectId param as alternative to id', async () => {
      const context = mockExecutionContext(
        { id: 'user-123' },
        { projectId: 'project-123' },
      );

      projectService.findById.mockResolvedValue(mockProject);

      const result = await guard.canActivate(context);

      expect(result).toBe(true);
      expect(projectService.findById).toHaveBeenCalledWith(
        'project-123',
        'user-123',
      );
    });

    it('should throw NotFoundException when project does not exist', async () => {
      const context = mockExecutionContext(
        { id: 'user-123' },
        { id: 'invalid-project' },
      );

      projectService.findById.mockResolvedValue(null);

      await expect(guard.canActivate(context)).rejects.toThrow(
        NotFoundException,
      );
      await expect(guard.canActivate(context)).rejects.toThrow(
        'Project with ID invalid-project not found',
      );
    });

    it('should throw NotFoundException when project belongs to different user', async () => {
      const context = mockExecutionContext(
        { id: 'user-456' },
        { id: 'project-123' },
      );

      // When a different user requests, the service returns null
      projectService.findById.mockResolvedValue(null);

      await expect(guard.canActivate(context)).rejects.toThrow(
        NotFoundException,
      );

      expect(projectService.findById).toHaveBeenCalledWith(
        'project-123',
        'user-456',
      );
    });

    it('should handle service errors properly', async () => {
      const context = mockExecutionContext(
        { id: 'user-123' },
        { id: 'project-123' },
      );

      projectService.findById.mockRejectedValue(
        new Error('Database connection error'),
      );

      await expect(guard.canActivate(context)).rejects.toThrow(
        'Database connection error',
      );
    });

    it('should use userId from user object if available', async () => {
      const context = mockExecutionContext(
        { id: 'user-123', userId: 'user-123' },
        { id: 'project-123' },
      );

      projectService.findById.mockResolvedValue(mockProject);

      const result = await guard.canActivate(context);

      expect(result).toBe(true);
    });
  });
});
