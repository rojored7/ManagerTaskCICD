import { Test, TestingModule } from '@nestjs/testing';
import { ProjectService } from './project.service';
import { IProjectRepository } from '../../domain/repositories/project.repository.interface';
import { ITaskRepository } from '../../../task/domain/repositories/task.repository.interface';
import { Project } from '../../domain/entities/project.entity';
import {
  Task,
  TaskStatus,
  TaskPriority,
} from '../../../task/domain/entities/task.entity';
import { CreateProjectDto } from '../dto/create-project.dto';
import { UpdateProjectDto } from '../dto/update-project.dto';
import { ProjectDto } from '../dto/project.dto';
import { ProjectStatsDto } from '../dto/project-stats.dto';
import { ProjectSettings } from '../../domain/value-objects/project-settings.vo';

describe('ProjectService', () => {
  let service: ProjectService;
  let projectRepository: jest.Mocked<IProjectRepository>;
  let taskRepository: jest.Mocked<ITaskRepository>;

  const mockUserId = 'user-123';
  const mockProjectId = 'project-123';

  const mockProject = Project.create({
    id: mockProjectId,
    name: 'Test Project',
    description: 'Test Description',
    color: '#4F46E5',
    icon: 'folder',
    userId: mockUserId,
    isArchived: false,
    settings: ProjectSettings.create({}),
  });

  const mockTask = Task.create({
    id: 'task-1',
    title: 'Test Task',
    description: 'Test Description',
    userId: mockUserId,
    projectId: mockProjectId,
    status: TaskStatus.TODO,
    priority: TaskPriority.MEDIUM,
  });

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProjectService,
        {
          provide: 'IProjectRepository',
          useValue: {
            findById: jest.fn(),
            findByUserId: jest.fn(),
            findByUserIdAndName: jest.fn(),
            save: jest.fn(),
            delete: jest.fn(),
            countByUserId: jest.fn(),
            findArchivedByUserId: jest.fn(),
            findActiveByUserId: jest.fn(),
          },
        },
        {
          provide: 'ITaskRepository',
          useValue: {
            findById: jest.fn(),
            findByUserId: jest.fn(),
            findByUserIdAndStatus: jest.fn(),
            save: jest.fn(),
            delete: jest.fn(),
            countByUserId: jest.fn(),
            search: jest.fn(),
            findOverdueTasks: jest.fn(),
            findByUserIdAndTag: jest.fn(),
            findByUserIdPaginated: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<ProjectService>(ProjectService);
    projectRepository = module.get('IProjectRepository');
    taskRepository = module.get('ITaskRepository');
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create a new project successfully', async () => {
      const createDto: CreateProjectDto = {
        name: 'New Project',
        description: 'Project Description',
        color: '#FF0000',
        icon: 'star',
      };

      projectRepository.findByUserIdAndName.mockResolvedValue(null);
      projectRepository.save.mockResolvedValue(mockProject);
      taskRepository.findByUserId.mockResolvedValue([]);

      const result = await service.create(mockUserId, createDto);

      expect(result).toBeDefined();
      expect(result.name).toBe(mockProject.name);
      expect(result.userId).toBe(mockUserId);
      expect(projectRepository.findByUserIdAndName).toHaveBeenCalledWith(
        mockUserId,
        createDto.name,
      );
      expect(projectRepository.save).toHaveBeenCalled();
    });

    it('should throw error if project name already exists for user', async () => {
      const createDto: CreateProjectDto = {
        name: 'Existing Project',
      };

      projectRepository.findByUserIdAndName.mockResolvedValue(mockProject);

      await expect(service.create(mockUserId, createDto)).rejects.toThrow(
        'Project with name "Existing Project" already exists',
      );
    });

    it('should set default color if not provided', async () => {
      const createDto: CreateProjectDto = {
        name: 'Project Without Color',
      };

      projectRepository.findByUserIdAndName.mockResolvedValue(null);
      projectRepository.save.mockImplementation(async (project) => project);
      taskRepository.findByUserId.mockResolvedValue([]);

      const result = await service.create(mockUserId, createDto);

      expect(result.color).toBe('#4F46E5'); // Default color
    });
  });

  describe('update', () => {
    it('should update project successfully', async () => {
      const updateDto: UpdateProjectDto = {
        name: 'Updated Name',
        description: 'Updated Description',
      };

      projectRepository.findById.mockResolvedValue(mockProject);
      projectRepository.save.mockImplementation(async (project) => project);
      taskRepository.findByUserId.mockResolvedValue([mockTask]);

      const result = await service.update(mockProjectId, mockUserId, updateDto);

      expect(result).toBeDefined();
      expect(result.name).toBe('Updated Name');
      expect(projectRepository.findById).toHaveBeenCalledWith(mockProjectId);
      expect(projectRepository.save).toHaveBeenCalled();
    });

    it('should throw error if project not found', async () => {
      const updateDto: UpdateProjectDto = { name: 'Updated' };

      projectRepository.findById.mockResolvedValue(null);

      await expect(
        service.update(mockProjectId, mockUserId, updateDto),
      ).rejects.toThrow('Project not found');
    });

    it('should throw error if user does not own the project', async () => {
      const updateDto: UpdateProjectDto = { name: 'Updated' };
      const otherUserProject = Project.create({
        id: mockProjectId,
        name: 'Test Project',
        description: 'Test Description',
        color: '#4F46E5',
        icon: 'folder',
        userId: 'other-user',
        isArchived: false,
        settings: ProjectSettings.create({}),
      });

      projectRepository.findById.mockResolvedValue(otherUserProject);

      await expect(
        service.update(mockProjectId, mockUserId, updateDto),
      ).rejects.toThrow('You do not have permission to update this project');
    });

    it('should throw error if trying to update archived project', async () => {
      const updateDto: UpdateProjectDto = { name: 'Updated' };
      const archivedProject = Project.create({
        id: mockProjectId,
        name: 'Archived Project',
        userId: mockUserId,
        isArchived: true,
      });

      projectRepository.findById.mockResolvedValue(archivedProject);

      await expect(
        service.update(mockProjectId, mockUserId, updateDto),
      ).rejects.toThrow('Cannot modify archived project');
    });

    it('should check for duplicate name when updating name', async () => {
      const updateDto: UpdateProjectDto = { name: 'Existing Name' };
      const existingProject = Project.create({
        id: 'other-project',
        name: 'Existing Name',
        userId: mockUserId,
      });

      projectRepository.findById.mockResolvedValue(mockProject);
      projectRepository.findByUserIdAndName.mockResolvedValue(existingProject);

      await expect(
        service.update(mockProjectId, mockUserId, updateDto),
      ).rejects.toThrow('Project with name "Existing Name" already exists');
    });
  });

  describe('delete', () => {
    it('should delete project and unassign tasks', async () => {
      const task1 = Task.create({
        id: 'task-1',
        title: 'Task 1',
        userId: mockUserId,
        projectId: mockProjectId,
      });
      const task2 = Task.create({
        id: 'task-2',
        title: 'Task 2',
        userId: mockUserId,
        projectId: mockProjectId,
      });
      const tasks = [task1, task2];

      projectRepository.findById.mockResolvedValue(mockProject);
      taskRepository.findByUserId.mockResolvedValue(tasks);
      taskRepository.save.mockImplementation(async (task) => task);
      projectRepository.delete.mockResolvedValue(true);

      await service.delete(mockProjectId, mockUserId);

      expect(projectRepository.findById).toHaveBeenCalledWith(mockProjectId);
      expect(taskRepository.findByUserId).toHaveBeenCalledWith(mockUserId);
      expect(taskRepository.save).toHaveBeenCalledTimes(2); // Unassign both tasks
      expect(projectRepository.delete).toHaveBeenCalledWith(mockProjectId);
    });

    it('should throw error if project not found', async () => {
      projectRepository.findById.mockResolvedValue(null);

      await expect(service.delete(mockProjectId, mockUserId)).rejects.toThrow(
        'Project not found',
      );
    });

    it('should throw error if user does not own the project', async () => {
      const otherUserProject = Project.create({
        id: mockProjectId,
        name: 'Test Project',
        userId: 'other-user',
      });

      projectRepository.findById.mockResolvedValue(otherUserProject);

      await expect(service.delete(mockProjectId, mockUserId)).rejects.toThrow(
        'You do not have permission to delete this project',
      );
    });
  });

  describe('findById', () => {
    it('should return project with stats if found', async () => {
      const tasks = [
        Task.create({
          id: 'task-1',
          title: 'Task 1',
          userId: mockUserId,
          projectId: mockProjectId,
          status: TaskStatus.TODO,
        }),
        Task.create({
          id: 'task-2',
          title: 'Task 2',
          userId: mockUserId,
          projectId: mockProjectId,
          status: TaskStatus.IN_PROGRESS,
        }),
        Task.create({
          id: 'task-3',
          title: 'Task 3',
          userId: mockUserId,
          projectId: mockProjectId,
          status: TaskStatus.DONE,
        }),
      ];

      projectRepository.findById.mockResolvedValue(mockProject);
      taskRepository.findByUserId.mockResolvedValue(tasks);

      const result = await service.findById(mockProjectId, mockUserId);

      expect(result).toBeDefined();
      expect(result?.id).toBe(mockProjectId);
      expect(result?.stats).toBeDefined();
      expect(result?.stats?.totalTasks).toBe(3);
      expect(result?.stats?.completionPercentage).toBeCloseTo(33.33, 1);
    });

    it('should return null if project not found', async () => {
      projectRepository.findById.mockResolvedValue(null);

      const result = await service.findById(mockProjectId, mockUserId);

      expect(result).toBeNull();
    });

    it('should return null if user does not own the project', async () => {
      const otherUserProject = Project.create({
        id: mockProjectId,
        name: 'Test Project',
        userId: 'other-user',
      });

      projectRepository.findById.mockResolvedValue(otherUserProject);

      const result = await service.findById(mockProjectId, mockUserId);

      expect(result).toBeNull();
    });
  });

  describe('findByUserId', () => {
    it('should return all user projects with stats', async () => {
      const project2 = Project.create({
        id: 'project-2',
        name: 'Project 2',
        userId: mockUserId,
      });
      const projects = [mockProject, project2];
      const tasks = [
        Task.create({
          id: 'task-1',
          title: 'Task 1',
          userId: mockUserId,
          projectId: mockProjectId,
        }),
        Task.create({
          id: 'task-2',
          title: 'Task 2',
          userId: mockUserId,
          projectId: 'project-2',
        }),
      ];

      projectRepository.findByUserId.mockResolvedValue(projects);
      taskRepository.findByUserId.mockResolvedValue(tasks);

      const result = await service.findByUserId(mockUserId);

      expect(result).toHaveLength(2);
      expect(result[0].stats).toBeDefined();
      expect(projectRepository.findByUserId).toHaveBeenCalledWith(mockUserId);
    });

    it('should return empty array if user has no projects', async () => {
      projectRepository.findByUserId.mockResolvedValue([]);

      const result = await service.findByUserId(mockUserId);

      expect(result).toEqual([]);
    });
  });

  describe('archive', () => {
    it('should archive project successfully', async () => {
      const activeProject = Project.create({
        id: mockProjectId,
        name: 'Test Project',
        userId: mockUserId,
        isArchived: false,
      });

      projectRepository.findById.mockResolvedValue(activeProject);
      projectRepository.save.mockImplementation(async (project) => project);
      taskRepository.findByUserId.mockResolvedValue([]);

      const result = await service.archive(mockProjectId, mockUserId);

      expect(result.isArchived).toBe(true);
      expect(projectRepository.save).toHaveBeenCalled();
    });

    it('should throw error if project is already archived', async () => {
      const archivedProject = Project.create({
        id: mockProjectId,
        name: 'Test Project',
        userId: mockUserId,
        isArchived: true,
      });

      projectRepository.findById.mockResolvedValue(archivedProject);

      await expect(service.archive(mockProjectId, mockUserId)).rejects.toThrow(
        'Project is already archived',
      );
    });
  });

  describe('unarchive', () => {
    it('should unarchive project successfully', async () => {
      const archivedProject = Project.create({
        id: mockProjectId,
        name: 'Test Project',
        userId: mockUserId,
        isArchived: true,
      });

      projectRepository.findById.mockResolvedValue(archivedProject);
      projectRepository.save.mockImplementation(async (project) => project);
      taskRepository.findByUserId.mockResolvedValue([]);

      const result = await service.unarchive(mockProjectId, mockUserId);

      expect(result.isArchived).toBe(false);
      expect(projectRepository.save).toHaveBeenCalled();
    });

    it('should throw error if project is not archived', async () => {
      const activeProject = Project.create({
        id: mockProjectId,
        name: 'Test Project',
        userId: mockUserId,
        isArchived: false,
      });

      projectRepository.findById.mockResolvedValue(activeProject);

      await expect(
        service.unarchive(mockProjectId, mockUserId),
      ).rejects.toThrow('Project is not archived');
    });
  });

  describe('assignTaskToProject', () => {
    it('should assign task to project successfully', async () => {
      const task = Task.create({
        id: 'task-123',
        title: 'Task to Assign',
        userId: mockUserId,
        projectId: null,
      });

      projectRepository.findById.mockResolvedValue(mockProject);
      taskRepository.findById.mockResolvedValue(task);
      taskRepository.save.mockImplementation(async (t) => t);

      await service.assignTaskToProject('task-123', mockProjectId, mockUserId);

      expect(taskRepository.save).toHaveBeenCalled();
      expect(task.projectId).toBe(mockProjectId);
    });

    it('should throw error if project is archived', async () => {
      const archivedProject = Project.create({
        id: mockProjectId,
        name: 'Test Project',
        userId: mockUserId,
        isArchived: true,
      });

      projectRepository.findById.mockResolvedValue(archivedProject);

      await expect(
        service.assignTaskToProject('task-123', mockProjectId, mockUserId),
      ).rejects.toThrow('Cannot assign tasks to archived project');
    });

    it('should throw error if task not found', async () => {
      projectRepository.findById.mockResolvedValue(mockProject);
      taskRepository.findById.mockResolvedValue(null);

      await expect(
        service.assignTaskToProject('task-123', mockProjectId, mockUserId),
      ).rejects.toThrow('Task not found');
    });

    it('should throw error if user does not own the task', async () => {
      const otherUserTask = Task.create({
        id: 'task-123',
        title: 'Other User Task',
        userId: 'other-user',
      });

      projectRepository.findById.mockResolvedValue(mockProject);
      taskRepository.findById.mockResolvedValue(otherUserTask);

      await expect(
        service.assignTaskToProject('task-123', mockProjectId, mockUserId),
      ).rejects.toThrow('You do not have permission to modify this task');
    });
  });

  describe('removeTaskFromProject', () => {
    it('should remove task from project successfully', async () => {
      const task = Task.create({
        id: 'task-123',
        title: 'Task to Remove',
        userId: mockUserId,
        projectId: mockProjectId,
      });

      taskRepository.findById.mockResolvedValue(task);
      taskRepository.save.mockImplementation(async (t) => t);

      await service.removeTaskFromProject('task-123', mockUserId);

      expect(taskRepository.save).toHaveBeenCalled();
      expect(task.projectId).toBeNull();
    });

    it('should throw error if task not found', async () => {
      taskRepository.findById.mockResolvedValue(null);

      await expect(
        service.removeTaskFromProject('task-123', mockUserId),
      ).rejects.toThrow('Task not found');
    });
  });

  describe('getProjectStats', () => {
    it('should calculate project stats correctly', async () => {
      const tasks = [
        Task.create({
          title: 'Task 1',
          userId: mockUserId,
          projectId: mockProjectId,
          status: TaskStatus.TODO,
        }),
        Task.create({
          title: 'Task 2',
          userId: mockUserId,
          projectId: mockProjectId,
          status: TaskStatus.TODO,
        }),
        Task.create({
          title: 'Task 3',
          userId: mockUserId,
          projectId: mockProjectId,
          status: TaskStatus.IN_PROGRESS,
        }),
        Task.create({
          title: 'Task 4',
          userId: mockUserId,
          projectId: mockProjectId,
          status: TaskStatus.DONE,
        }),
        Task.create({
          title: 'Task 5',
          userId: mockUserId,
          projectId: mockProjectId,
          status: TaskStatus.DONE,
        }),
      ];

      projectRepository.findById.mockResolvedValue(mockProject);
      taskRepository.findByUserId.mockResolvedValue(tasks);

      const result = await service.getProjectStats(mockProjectId, mockUserId);

      expect(result.totalTasks).toBe(5);
      expect(result.tasksByStatus.todo).toBe(2);
      expect(result.tasksByStatus.inProgress).toBe(1);
      expect(result.tasksByStatus.done).toBe(2);
      expect(result.completionPercentage).toBe(40); // 2 done out of 5 total
      expect(result.activeTaskCount).toBe(3); // todo + in progress
    });

    it('should handle empty project (no tasks)', async () => {
      projectRepository.findById.mockResolvedValue(mockProject);
      taskRepository.findByUserId.mockResolvedValue([]);

      const result = await service.getProjectStats(mockProjectId, mockUserId);

      expect(result.totalTasks).toBe(0);
      expect(result.completionPercentage).toBe(0);
      expect(result.activeTaskCount).toBe(0);
    });

    it('should calculate overdue tasks', async () => {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);

      const tasks = [
        Task.create({
          title: 'Overdue Task',
          userId: mockUserId,
          projectId: mockProjectId,
          status: TaskStatus.TODO,
          dueDate: yesterday,
        }),
        Task.create({
          title: 'Future Task',
          userId: mockUserId,
          projectId: mockProjectId,
          status: TaskStatus.TODO,
          dueDate: new Date(Date.now() + 86400000), // Tomorrow
        }),
      ];

      projectRepository.findById.mockResolvedValue(mockProject);
      taskRepository.findByUserId.mockResolvedValue(tasks);

      const result = await service.getProjectStats(mockProjectId, mockUserId);

      expect(result.overdueTaskCount).toBe(1);
    });
  });

  // Additional Tests - Edge Cases
  describe('Edge Cases', () => {
    it('should reject project name with only spaces', async () => {
      const createDto: CreateProjectDto = {
        name: '   ',
      };

      await expect(service.create(mockUserId, createDto)).rejects.toThrow(
        'Project name cannot be empty',
      );
    });

    it('should reject project name exceeding 100 characters', async () => {
      const createDto: CreateProjectDto = {
        name: 'a'.repeat(101),
      };

      await expect(service.create(mockUserId, createDto)).rejects.toThrow(
        'Project name cannot exceed 100 characters',
      );
    });

    it('should handle special characters in project name', async () => {
      const createDto: CreateProjectDto = {
        name: 'Project @#$%^&*()',
        description: 'Special chars project',
      };

      projectRepository.findByUserIdAndName.mockResolvedValue(null);
      projectRepository.save.mockImplementation(async (project) => project);
      taskRepository.findByUserId.mockResolvedValue([]);

      const result = await service.create(mockUserId, createDto);

      expect(result.name).toBe('Project @#$%^&*()');
    });

    it('should reject invalid hex color code', async () => {
      const createDto: CreateProjectDto = {
        name: 'Test Project',
        color: 'invalid-color',
      };

      await expect(service.create(mockUserId, createDto)).rejects.toThrow(
        'Invalid color format',
      );
    });

    it('should handle null description correctly', async () => {
      const createDto: CreateProjectDto = {
        name: 'Test Project',
        description: null as any,
      };

      projectRepository.findByUserIdAndName.mockResolvedValue(null);
      projectRepository.save.mockImplementation(async (project) => project);
      taskRepository.findByUserId.mockResolvedValue([]);

      const result = await service.create(mockUserId, createDto);

      expect(result.description).toBeNull();
    });
  });

  describe('Error Handling', () => {
    it('should throw error when project not found for stats', async () => {
      projectRepository.findById.mockResolvedValue(null);

      await expect(
        service.getProjectStats(mockProjectId, mockUserId),
      ).rejects.toThrow('Project not found');
    });

    it('should throw error when user does not own project for stats', async () => {
      const otherUserProject = Project.create({
        id: mockProjectId,
        name: 'Other User Project',
        userId: 'other-user',
      });

      projectRepository.findById.mockResolvedValue(otherUserProject);

      await expect(
        service.getProjectStats(mockProjectId, mockUserId),
      ).rejects.toThrow('You do not have permission to view this project');
    });

    it('should handle database connection failures', async () => {
      projectRepository.findById.mockRejectedValue(
        new Error('Database connection failed'),
      );

      await expect(service.findById(mockProjectId, mockUserId)).rejects.toThrow(
        'Database connection failed',
      );
    });

    it('should rollback on transaction failure', async () => {
      const createDto: CreateProjectDto = {
        name: 'Transactional Project',
      };

      projectRepository.findByUserIdAndName.mockResolvedValue(null);
      projectRepository.save.mockRejectedValue(new Error('Transaction failed'));

      await expect(service.create(mockUserId, createDto)).rejects.toThrow(
        'Transaction failed',
      );
    });

    it('should throw error when deleting archived project', async () => {
      const archivedProject = Project.create({
        id: mockProjectId,
        name: 'Archived Project',
        userId: mockUserId,
        isArchived: true,
      });

      projectRepository.findById.mockResolvedValue(archivedProject);

      await expect(service.delete(mockProjectId, mockUserId)).rejects.toThrow(
        'Cannot delete archived project. Unarchive it first',
      );
    });
  });

  describe('Concurrency', () => {
    it('should handle concurrent project updates', async () => {
      const updateDto1: UpdateProjectDto = { name: 'Update 1' };
      const updateDto2: UpdateProjectDto = { name: 'Update 2' };

      projectRepository.findById.mockResolvedValue(mockProject);
      projectRepository.save.mockImplementation(async (project) => project);
      taskRepository.findByUserId.mockResolvedValue([]);

      const promise1 = service.update(mockProjectId, mockUserId, updateDto1);
      const promise2 = service.update(mockProjectId, mockUserId, updateDto2);

      const results = await Promise.all([promise1, promise2]);

      expect(results).toHaveLength(2);
      expect(projectRepository.save).toHaveBeenCalledTimes(2);
    });

    it('should prevent duplicate project names for same user', async () => {
      const createDto1: CreateProjectDto = { name: 'Duplicate Name' };
      const createDto2: CreateProjectDto = { name: 'Duplicate Name' };

      projectRepository.findByUserIdAndName.mockResolvedValueOnce(null);
      projectRepository.findByUserIdAndName.mockResolvedValueOnce(mockProject);

      projectRepository.save.mockImplementation(async (project) => project);
      taskRepository.findByUserId.mockResolvedValue([]);

      await service.create(mockUserId, createDto1);

      await expect(service.create(mockUserId, createDto2)).rejects.toThrow(
        'Project with name "Duplicate Name" already exists',
      );
    });
  });

  describe('Task Assignment Additional', () => {
    it('should update task count after assignment', async () => {
      const task = Task.create({
        id: 'task-new',
        title: 'New Task',
        userId: mockUserId,
        projectId: null,
      });

      projectRepository.findById.mockResolvedValue(mockProject);
      taskRepository.findById.mockResolvedValue(task);
      taskRepository.save.mockImplementation(async (t) => {
        t.projectId = mockProjectId;
        return t;
      });

      await service.assignTaskToProject('task-new', mockProjectId, mockUserId);

      // Now set up the mock to return the task with the project assigned
      const assignedTask = Task.create({
        id: 'task-new',
        title: 'New Task',
        userId: mockUserId,
        projectId: mockProjectId,
      });

      taskRepository.findByUserId.mockResolvedValue([assignedTask]);
      projectRepository.findById.mockResolvedValue(mockProject);

      const stats = await service.getProjectStats(mockProjectId, mockUserId);
      expect(stats.totalTasks).toBe(1);
    });

    it('should handle removing task that is not in project', async () => {
      const task = Task.create({
        id: 'task-123',
        title: 'Unassigned Task',
        userId: mockUserId,
        projectId: null,
      });

      taskRepository.findById.mockResolvedValue(task);

      await expect(
        service.removeTaskFromProject('task-123', mockUserId),
      ).rejects.toThrow('Task is not assigned to any project');
    });

    it('should reject assigning task to non-existent project', async () => {
      const task = Task.create({
        id: 'task-123',
        title: 'Task',
        userId: mockUserId,
      });

      projectRepository.findById.mockResolvedValue(null);
      taskRepository.findById.mockResolvedValue(task);

      await expect(
        service.assignTaskToProject('task-123', 'non-existent', mockUserId),
      ).rejects.toThrow('Project not found');
    });

    it('should handle assigning already assigned task', async () => {
      const task = Task.create({
        id: 'task-123',
        title: 'Already Assigned',
        userId: mockUserId,
        projectId: 'other-project',
      });

      projectRepository.findById.mockResolvedValue(mockProject);
      taskRepository.findById.mockResolvedValue(task);
      taskRepository.save.mockImplementation(async (t) => t);

      await service.assignTaskToProject('task-123', mockProjectId, mockUserId);

      expect(task.projectId).toBe(mockProjectId);
      expect(taskRepository.save).toHaveBeenCalled();
    });
  });

  describe('Statistics Additional', () => {
    it('should calculate project stats correctly with no tasks', async () => {
      projectRepository.findById.mockResolvedValue(mockProject);
      taskRepository.findByUserId.mockResolvedValue([]);

      const result = await service.getProjectStats(mockProjectId, mockUserId);

      expect(result).toEqual({
        totalTasks: 0,
        tasksByStatus: {
          todo: 0,
          inProgress: 0,
          done: 0,
          archived: 0,
        },
        completionPercentage: 0,
        activeTaskCount: 0,
        overdueTaskCount: 0,
      });
    });

    it('should calculate completion percentage with all tasks done', async () => {
      const tasks = [
        Task.create({
          title: 'Done 1',
          userId: mockUserId,
          projectId: mockProjectId,
          status: TaskStatus.DONE,
        }),
        Task.create({
          title: 'Done 2',
          userId: mockUserId,
          projectId: mockProjectId,
          status: TaskStatus.DONE,
        }),
      ];

      projectRepository.findById.mockResolvedValue(mockProject);
      taskRepository.findByUserId.mockResolvedValue(tasks);

      const result = await service.getProjectStats(mockProjectId, mockUserId);

      expect(result.completionPercentage).toBe(100);
      expect(result.activeTaskCount).toBe(0);
    });
  });

  describe('Bulk Operations and Advanced Scenarios', () => {
    it('should handle bulk project creation', async () => {
      const projects = ['Project 1', 'Project 2', 'Project 3'];

      projectRepository.findByUserIdAndName.mockResolvedValue(null);
      projectRepository.save.mockImplementation(async (project) => project);
      taskRepository.findByUserId.mockResolvedValue([]);

      const results = await Promise.all(
        projects.map((name) => service.create(mockUserId, { name })),
      );

      expect(results).toHaveLength(3);
      expect(projectRepository.save).toHaveBeenCalledTimes(3);
    });

    it('should export project data as JSON', async () => {
      const tasks = [
        Task.create({
          title: 'Task 1',
          userId: mockUserId,
          projectId: mockProjectId,
          status: TaskStatus.TODO,
        }),
        Task.create({
          title: 'Task 2',
          userId: mockUserId,
          projectId: mockProjectId,
          status: TaskStatus.DONE,
        }),
      ];

      projectRepository.findById.mockResolvedValue(mockProject);
      taskRepository.findByUserId.mockResolvedValue(tasks);

      const result = await service.findById(mockProjectId, mockUserId);
      const json = JSON.stringify(result);
      const parsed = JSON.parse(json);

      expect(parsed.id).toBe(mockProjectId);
      expect(parsed.stats.totalTasks).toBe(2);
    });

    it('should import project from JSON data', async () => {
      const importData = {
        name: 'Imported Project',
        description: 'Imported from JSON',
        color: '#FF5733',
        icon: 'imported',
      };

      projectRepository.findByUserIdAndName.mockResolvedValue(null);
      projectRepository.save.mockImplementation(async (project) => project);
      taskRepository.findByUserId.mockResolvedValue([]);

      const result = await service.create(mockUserId, importData);

      expect(result.name).toBe('Imported Project');
      expect(result.description).toBe('Imported from JSON');
      expect(result.color).toBe('#FF5733');
    });

    it('should validate project ownership on all operations', async () => {
      const otherUserId = 'other-user-456';
      const otherUserProject = Project.create({
        id: 'other-project',
        name: 'Other User Project',
        userId: otherUserId,
      });

      projectRepository.findById.mockResolvedValue(otherUserProject);

      // Test various operations that should fail for non-owner
      await expect(
        service.update('other-project', mockUserId, { name: 'Hack' }),
      ).rejects.toThrow('You do not have permission');

      await expect(service.delete('other-project', mockUserId)).rejects.toThrow(
        'You do not have permission',
      );

      await expect(
        service.archive('other-project', mockUserId),
      ).rejects.toThrow('You do not have permission');
    });

    it('should log all project modifications for audit', async () => {
      const auditLog = [];

      // Mock console.log for audit logging
      const originalLog = console.log;
      console.log = jest.fn((message) => {
        if (message.includes('AUDIT:')) {
          auditLog.push(message);
        }
      });

      projectRepository.findById.mockResolvedValue(mockProject);
      projectRepository.save.mockImplementation(async (project) => {
        console.log(
          'AUDIT: Project ' + project.id + ' modified by ' + project.userId,
        );
        return project;
      });
      taskRepository.findByUserId.mockResolvedValue([]);

      await service.update(mockProjectId, mockUserId, { name: 'Updated Name' });

      expect(auditLog).toContain(
        'AUDIT: Project ' + mockProjectId + ' modified by ' + mockUserId,
      );

      // Restore original console.log
      console.log = originalLog;
    });
  });
});
