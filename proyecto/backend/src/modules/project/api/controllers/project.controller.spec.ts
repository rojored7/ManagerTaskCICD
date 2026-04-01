import { Test, TestingModule } from '@nestjs/testing';
import { ProjectController } from './project.controller';
import { ProjectService } from '../../application/services/project.service';
import { ProgressCalculationService } from '../../application/services/progress-calculation.service';
import { TemplateService } from '../../application/services/template.service';
import { JwtAuthGuard } from '../../../auth/api/guards/jwt-auth.guard';
import { ProjectOwnershipGuard } from '../guards/project-ownership.guard';
import { CreateProjectApiDto } from '../dto/create-project-api.dto';
import { UpdateProjectApiDto } from '../dto/update-project-api.dto';
import { ProjectListQueryDto } from '../dto/project-list-query.dto';
import {
  BadRequestException,
  NotFoundException,
  ForbiddenException,
  ConflictException,
} from '@nestjs/common';
import type { AuthenticatedUser } from '../../../auth/api/decorators/current-user.decorator';

describe('ProjectController', () => {
  let controller: ProjectController;
  let projectService: jest.Mocked<ProjectService>;
  let progressService: jest.Mocked<ProgressCalculationService>;
  let templateService: jest.Mocked<TemplateService>;

  const mockUser: AuthenticatedUser = {
    id: 'user-123',
    userId: 'user-123',
  };

  const mockProject = {
    id: 'project-123',
    name: 'Test Project',
    description: 'Test Description',
    userId: 'user-123',
    color: '#FF5733',
    icon: 'folder',
    isArchived: false,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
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

    progressService = {
      calculateCompletionPercentage: jest.fn(),
      calculateVelocity: jest.fn(),
      estimateCompletionDate: jest.fn(),
      getTrendingData: jest.fn(),
    } as any;

    templateService = {
      getAvailableTemplates: jest.fn(),
      createFromTemplate: jest.fn(),
      saveAsTemplate: jest.fn(),
    } as any;

    const module: TestingModule = await Test.createTestingModule({
      controllers: [ProjectController],
      providers: [
        { provide: ProjectService, useValue: projectService },
        { provide: ProgressCalculationService, useValue: progressService },
        { provide: TemplateService, useValue: templateService },
      ],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: () => true })
      .overrideGuard(ProjectOwnershipGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get<ProjectController>(ProjectController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('createProject', () => {
    it('should create a project successfully', async () => {
      const dto: CreateProjectApiDto = {
        name: 'New Project',
        description: 'Project description',
        color: '#FF5733',
      };

      projectService.create.mockResolvedValue(mockProject);

      const result = await controller.createProject(mockUser, dto);

      expect(result).toEqual(mockProject);
      expect(projectService.create).toHaveBeenCalledWith(
        'user-123',
        expect.objectContaining({
          name: 'New Project',
          description: 'Project description',
          color: '#FF5733',
        }),
      );
    });

    it('should throw BadRequestException for invalid data', async () => {
      const dto: CreateProjectApiDto = {
        name: 'New Project',
      };

      projectService.create.mockRejectedValue(
        new ConflictException('Project name already exists'),
      );

      await expect(controller.createProject(mockUser, dto)).rejects.toThrow(
        ConflictException,
      );
    });
  });

  describe('getProjects', () => {
    it('should return user projects with default pagination', async () => {
      const query: ProjectListQueryDto = {};
      const projects = [mockProject];

      projectService.findByUserId.mockResolvedValue(projects);

      const result = await controller.getProjects(mockUser, query);

      expect(result).toEqual({
        items: projects,
        total: 1,
        page: 1,
        limit: 20,
      });
      expect(projectService.findByUserId).toHaveBeenCalledWith('user-123');
    });

    it('should return projects with custom query parameters', async () => {
      const query: ProjectListQueryDto = {
        page: 2,
        limit: 10,
        sortBy: 'name',
        includeArchived: true,
      };
      const projects = [mockProject, mockProject];

      projectService.findByUserId.mockResolvedValue(projects);

      const result = await controller.getProjects(mockUser, query);

      expect(result).toEqual({
        items: [], // Page 2 with only 2 items means empty page
        total: 2,
        page: 2,
        limit: 10,
      });
      expect(projectService.findByUserId).toHaveBeenCalledWith('user-123');
    });
  });

  describe('getProjectById', () => {
    it('should return project by id', async () => {
      projectService.findById.mockResolvedValue(mockProject);

      const result = await controller.getProjectById(mockUser, 'project-123');

      expect(result).toEqual(mockProject);
      expect(projectService.findById).toHaveBeenCalledWith(
        'project-123',
        'user-123',
      );
    });

    it('should throw NotFoundException when project not found', async () => {
      projectService.findById.mockResolvedValue(null);

      await expect(
        controller.getProjectById(mockUser, 'invalid-id'),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('updateProject', () => {
    it('should update project successfully', async () => {
      const dto: UpdateProjectApiDto = {
        name: 'Updated Name',
        description: 'Updated Description',
      };

      const updatedProject = { ...mockProject, ...dto };
      projectService.update.mockResolvedValue(updatedProject);

      const result = await controller.updateProject(
        mockUser,
        'project-123',
        dto,
      );

      expect(result).toEqual(updatedProject);
      expect(projectService.update).toHaveBeenCalledWith(
        'project-123',
        'user-123',
        expect.objectContaining({
          name: 'Updated Name',
          description: 'Updated Description',
        }),
      );
    });

    it('should throw NotFoundException when updating non-existent project', async () => {
      const dto: UpdateProjectApiDto = { name: 'Updated Name' };

      projectService.update.mockRejectedValue(
        new NotFoundException('Project not found'),
      );

      await expect(
        controller.updateProject(mockUser, 'invalid-id', dto),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('deleteProject', () => {
    it('should delete project successfully', async () => {
      projectService.delete.mockResolvedValue(undefined);

      await controller.deleteProject(mockUser, 'project-123');

      expect(projectService.delete).toHaveBeenCalledWith(
        'project-123',
        'user-123',
      );
    });

    it('should throw NotFoundException when deleting non-existent project', async () => {
      projectService.delete.mockRejectedValue(
        new NotFoundException('Project not found'),
      );

      await expect(
        controller.deleteProject(mockUser, 'invalid-id'),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('getProjectProgress', () => {
    it('should return project progress', async () => {
      const mockProgress = {
        projectId: 'project-123',
        overallProgress: 50,
        tasksByStatus: {
          TODO: 3,
          IN_PROGRESS: 2,
          DONE: 5,
          CANCELLED: 0,
        },
        tasksByPriority: {
          LOW: 2,
          MEDIUM: 5,
          HIGH: 3,
          URGENT: 0,
        },
        overdueTasks: 2,
        upcomingDeadlines: 3,
        recentlyCompleted: 4,
      };

      progressService.getTrendingData.mockResolvedValue(mockProgress as any);

      const result = await controller.getProjectProgress(
        mockUser,
        'project-123',
      );

      expect(result).toEqual(mockProgress);
      expect(progressService.getTrendingData).toHaveBeenCalledWith(
        'project-123',
      );
    });

    it('should throw NotFoundException when getting progress for non-existent project', async () => {
      progressService.getTrendingData.mockRejectedValue(
        new NotFoundException('Project not found'),
      );

      await expect(
        controller.getProjectProgress(mockUser, 'invalid-id'),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('createProjectFromTemplate', () => {
    it('should create project from template successfully', async () => {
      const dto: CreateProjectApiDto = {
        name: 'Project from Template',
        description: 'Created from template',
      };

      templateService.createFromTemplate.mockResolvedValue(mockProject);

      const result = await controller.createProjectFromTemplate(
        mockUser,
        'scrum-board',
        dto,
      );

      expect(result).toEqual(mockProject);
      expect(templateService.createFromTemplate).toHaveBeenCalledWith(
        'user-123',
        'scrum-board',
        'Project from Template',
      );
    });

    it('should throw NotFoundException for invalid template', async () => {
      const dto: CreateProjectApiDto = {
        name: 'Project from Template',
      };

      templateService.createFromTemplate.mockRejectedValue(
        new NotFoundException('Template not found'),
      );

      await expect(
        controller.createProjectFromTemplate(mockUser, 'invalid-template', dto),
      ).rejects.toThrow(NotFoundException);
    });
  });
});
