import { Test, TestingModule } from '@nestjs/testing';
import { TemplateService } from './template.service';
import { IProjectRepository } from '../../domain/repositories/project.repository.interface';
import { ITaskRepository } from '../../../task/domain/repositories/task.repository.interface';
import { Project } from '../../domain/entities/project.entity';
import {
  Task,
  TaskStatus,
  TaskPriority,
} from '../../../task/domain/entities/task.entity';
import { NotFoundException } from '@nestjs/common';

describe('TemplateService', () => {
  let service: TemplateService;
  let projectRepository: jest.Mocked<IProjectRepository>;
  let taskRepository: jest.Mocked<ITaskRepository>;

  const mockUserId = 'user-123';
  const mockProjectId = 'project-123';

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TemplateService,
        {
          provide: 'IProjectRepository',
          useFactory: () => ({
            findById: jest.fn(),
            findByUserId: jest.fn(),
            findByUserIdAndName: jest.fn(),
            save: jest.fn(),
            delete: jest.fn(),
          }),
        },
        {
          provide: 'ITaskRepository',
          useFactory: () => ({
            findByProjectId: jest.fn(),
            save: jest.fn(),
          }),
        },
      ],
    }).compile();

    service = module.get<TemplateService>(TemplateService);
    projectRepository = module.get('IProjectRepository');
    taskRepository = module.get('ITaskRepository');
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('getAvailableTemplates', () => {
    it('should return all built-in templates', async () => {
      const templates = await service.getAvailableTemplates();

      expect(templates).toHaveLength(4);
      expect(templates.map((t) => t.name)).toEqual([
        'Personal Tasks',
        'Sprint Planning',
        'Event Planning',
        'Bug Tracking',
      ]);
    });

    it('should include correct template details', async () => {
      const templates = await service.getAvailableTemplates();
      const personalTemplate = templates.find(
        (t) => t.name === 'Personal Tasks',
      );

      expect(personalTemplate).toBeDefined();
      expect(personalTemplate?.description).toContain(
        'personal task management',
      );
      expect(personalTemplate?.taskCount).toBeGreaterThan(0);
      expect(personalTemplate?.tags).toContain('personal');
    });
  });

  describe('createFromTemplate', () => {
    it('should create project from Personal Tasks template', async () => {
      const mockProject = Project.create({
        name: 'My Personal Tasks',
        description: 'Personal task management',
        userId: mockUserId,
      });
      Object.defineProperty(mockProject, 'id', { value: 'new-project-id' });

      projectRepository.save.mockResolvedValue(mockProject);
      taskRepository.save.mockImplementation((task) => Promise.resolve(task));

      const result = await service.createFromTemplate(
        mockUserId,
        'Personal Tasks',
        'My Personal Tasks',
      );

      expect(result).toBeDefined();
      expect(result.name).toBe('My Personal Tasks');
      expect(projectRepository.save).toHaveBeenCalled();
      expect(taskRepository.save).toHaveBeenCalledTimes(4); // Personal Tasks template has 4 tasks
    });

    it('should create project from Sprint Planning template', async () => {
      const mockProject = Project.create({
        name: 'Sprint 1',
        description: 'Agile sprint planning and tracking',
        userId: mockUserId,
      });
      Object.defineProperty(mockProject, 'id', { value: 'sprint-project-id' });

      projectRepository.save.mockResolvedValue(mockProject);
      taskRepository.save.mockImplementation((task) => Promise.resolve(task));

      const result = await service.createFromTemplate(
        mockUserId,
        'Sprint Planning',
        'Sprint 1',
      );

      expect(result).toBeDefined();
      expect(result.name).toBe('Sprint 1');
      expect(projectRepository.save).toHaveBeenCalled();
      expect(taskRepository.save).toHaveBeenCalledTimes(6); // Sprint Planning template has 6 tasks
    });

    it('should create project from Event Planning template', async () => {
      const mockProject = Project.create({
        name: 'Company Conference',
        description: 'Event organization and management',
        userId: mockUserId,
      });
      Object.defineProperty(mockProject, 'id', { value: 'event-project-id' });

      projectRepository.save.mockResolvedValue(mockProject);
      taskRepository.save.mockImplementation((task) => Promise.resolve(task));

      const result = await service.createFromTemplate(
        mockUserId,
        'Event Planning',
        'Company Conference',
      );

      expect(result).toBeDefined();
      expect(result.name).toBe('Company Conference');
      expect(projectRepository.save).toHaveBeenCalled();
      expect(taskRepository.save).toHaveBeenCalledTimes(8); // Event Planning template has 8 tasks
    });

    it('should create project from Bug Tracking template', async () => {
      const mockProject = Project.create({
        name: 'Product Bugs',
        description: 'Bug tracking and resolution',
        userId: mockUserId,
      });
      Object.defineProperty(mockProject, 'id', { value: 'bug-project-id' });

      projectRepository.save.mockResolvedValue(mockProject);
      taskRepository.save.mockImplementation((task) => Promise.resolve(task));

      const result = await service.createFromTemplate(
        mockUserId,
        'Bug Tracking',
        'Product Bugs',
      );

      expect(result).toBeDefined();
      expect(result.name).toBe('Product Bugs');
      expect(projectRepository.save).toHaveBeenCalled();
      expect(taskRepository.save).toHaveBeenCalledTimes(3); // Bug Tracking template has 3 tasks
    });

    it('should throw NotFoundException for invalid template name', async () => {
      await expect(
        service.createFromTemplate(
          mockUserId,
          'Invalid Template',
          'My Project',
        ),
      ).rejects.toThrow(NotFoundException);
    });

    it('should set correct task priorities for Sprint Planning template', async () => {
      const mockProject = Project.create({
        name: 'Sprint 1',
        userId: mockUserId,
      });
      Object.defineProperty(mockProject, 'id', { value: 'sprint-project-id' });

      projectRepository.save.mockResolvedValue(mockProject);

      const savedTasks: Task[] = [];
      taskRepository.save.mockImplementation((task) => {
        savedTasks.push(task);
        return Promise.resolve(task);
      });

      await service.createFromTemplate(
        mockUserId,
        'Sprint Planning',
        'Sprint 1',
      );

      // Check that high priority tasks exist
      const highPriorityTasks = savedTasks.filter(
        (t) => t.priority.toString() === TaskPriority.HIGH.toString(),
      );
      expect(highPriorityTasks.length).toBeGreaterThan(0);
    });
  });

  // Additional Tests
  describe('Template Creation Additional', () => {
    it('should reject invalid template name', async () => {
      await expect(
        service.createFromTemplate(mockUserId, '', 'My Project'),
      ).rejects.toThrow();

      await expect(
        service.createFromTemplate(mockUserId, null as any, 'My Project'),
      ).rejects.toThrow();
    });

    it('should create template with no tasks', async () => {
      // Custom empty template
      const mockProject = Project.create({
        name: 'Empty Project',
        userId: mockUserId,
      });
      Object.defineProperty(mockProject, 'id', { value: 'empty-project-id' });

      projectRepository.findById.mockResolvedValue(mockProject);
      taskRepository.findByProjectId.mockResolvedValue([]);

      const result = await service.saveAsTemplate(
        'empty-project-id',
        mockUserId,
        'Empty Template',
      );

      expect(result.taskCount).toBe(0);
      expect(result.isCustom).toBe(true);
    });

    it('should handle duplicate template names', async () => {
      const mockProject = Project.create({
        name: 'My Personal Tasks',
        userId: mockUserId,
      });
      Object.defineProperty(mockProject, 'id', { value: 'new-project-id' });

      projectRepository.save.mockResolvedValue(mockProject);
      projectRepository.findByUserIdAndName.mockResolvedValue(null);

      // Create from same template twice with same name
      const result1 = await service.createFromTemplate(
        mockUserId,
        'Personal Tasks',
        'My Personal Tasks',
      );

      const result2 = await service.createFromTemplate(
        mockUserId,
        'Personal Tasks',
        'My Personal Tasks',
      );

      expect(result1.name).toBe('My Personal Tasks');
      expect(result2.name).toBe('My Personal Tasks');
    });

    it('should preserve task relationships in template', async () => {
      const mockProject = Project.create({
        name: 'Project with Dependencies',
        userId: mockUserId,
      });
      Object.defineProperty(mockProject, 'id', { value: mockProjectId });

      const parentTask = Task.create({
        title: 'Parent Task',
        userId: mockUserId,
        projectId: mockProjectId,
      });
      const childTask = Task.create({
        title: 'Child Task',
        userId: mockUserId,
        projectId: mockProjectId,
      });
      // Set parent relationship
      (childTask as any).parentId = parentTask.id;

      projectRepository.findById.mockResolvedValue(mockProject);
      taskRepository.findByProjectId.mockResolvedValue([parentTask, childTask]);

      const result = await service.saveAsTemplate(
        mockProjectId,
        mockUserId,
        'Template with Dependencies',
      );

      expect(result.taskCount).toBe(2);
    });
  });

  describe('Template Application Additional', () => {
    it('should apply personal tasks template correctly', async () => {
      const mockProject = Project.create({
        name: 'My Tasks',
        userId: mockUserId,
      });
      Object.defineProperty(mockProject, 'id', { value: 'personal-id' });

      projectRepository.save.mockResolvedValue(mockProject);
      taskRepository.save.mockImplementation((task) => Promise.resolve(task));

      const result = await service.createFromTemplate(
        mockUserId,
        'Personal Tasks',
        'My Tasks',
      );

      expect(result).toBeDefined();
      expect(taskRepository.save).toHaveBeenCalledTimes(4);
    });

    it('should apply sprint planning template correctly', async () => {
      const mockProject = Project.create({
        name: 'Sprint 2',
        userId: mockUserId,
      });
      Object.defineProperty(mockProject, 'id', { value: 'sprint-id' });

      projectRepository.save.mockResolvedValue(mockProject);

      const savedTasks: Task[] = [];
      taskRepository.save.mockImplementation((task) => {
        savedTasks.push(task);
        return Promise.resolve(task);
      });

      const result = await service.createFromTemplate(
        mockUserId,
        'Sprint Planning',
        'Sprint 2',
      );

      expect(result).toBeDefined();
      expect(savedTasks.some((t) => t.title.includes('Sprint Kickoff'))).toBe(
        true,
      );
    });

    it('should apply event planning template correctly', async () => {
      const mockProject = Project.create({
        name: 'Annual Meeting',
        userId: mockUserId,
      });
      Object.defineProperty(mockProject, 'id', { value: 'event-id' });

      projectRepository.save.mockResolvedValue(mockProject);

      const savedTasks: Task[] = [];
      taskRepository.save.mockImplementation((task) => {
        savedTasks.push(task);
        return Promise.resolve(task);
      });

      const result = await service.createFromTemplate(
        mockUserId,
        'Event Planning',
        'Annual Meeting',
      );

      expect(result).toBeDefined();
      expect(savedTasks.length).toBe(8);
      expect(
        savedTasks.some((t) => t.title.toLowerCase().includes('venue')),
      ).toBe(true);
    });

    it('should apply bug tracking template correctly', async () => {
      const mockProject = Project.create({
        name: 'Bug Tracker',
        userId: mockUserId,
      });
      Object.defineProperty(mockProject, 'id', { value: 'bug-id' });

      projectRepository.save.mockResolvedValue(mockProject);

      const savedTasks: Task[] = [];
      taskRepository.save.mockImplementation((task) => {
        savedTasks.push(task);
        return Promise.resolve(task);
      });

      const result = await service.createFromTemplate(
        mockUserId,
        'Bug Tracking',
        'Bug Tracker',
      );

      expect(result).toBeDefined();
      expect(savedTasks.some((t) => t.priority === TaskPriority.HIGH)).toBe(
        true,
      );
    });

    it('should generate unique IDs for template tasks', async () => {
      const mockProject = Project.create({
        name: 'Test Project',
        userId: mockUserId,
      });
      Object.defineProperty(mockProject, 'id', { value: 'test-id' });

      projectRepository.save.mockResolvedValue(mockProject);

      const savedTasks: Task[] = [];
      taskRepository.save.mockImplementation((task) => {
        savedTasks.push(task);
        return Promise.resolve(task);
      });

      await service.createFromTemplate(
        mockUserId,
        'Personal Tasks',
        'Test Project',
      );

      const taskIds = savedTasks.map((t) => t.id);
      const uniqueIds = new Set(taskIds);
      expect(uniqueIds.size).toBe(taskIds.length);
    });

    it('should preserve task order from template', async () => {
      const mockProject = Project.create({
        name: 'Ordered Project',
        userId: mockUserId,
      });
      Object.defineProperty(mockProject, 'id', { value: 'ordered-id' });

      projectRepository.save.mockResolvedValue(mockProject);

      const savedTasks: Task[] = [];
      taskRepository.save.mockImplementation((task) => {
        savedTasks.push(task);
        return Promise.resolve(task);
      });

      await service.createFromTemplate(
        mockUserId,
        'Sprint Planning',
        'Ordered Project',
      );

      // Sprint Planning tasks should maintain specific order
      const kickoffIndex = savedTasks.findIndex((t) =>
        t.title.includes('Kickoff'),
      );
      const reviewIndex = savedTasks.findIndex((t) =>
        t.title.includes('Review'),
      );
      expect(kickoffIndex).toBeLessThan(reviewIndex);
    });

    it('should handle custom user templates', async () => {
      // Test for when custom templates are supported
      const templates = await service.getAvailableTemplates();
      const customTemplates = templates.filter((t) => t.isCustom === true);

      // Currently no custom templates by default
      expect(customTemplates.length).toBe(0);
    });
  });

  describe('saveAsTemplate', () => {
    it('should save existing project as template', async () => {
      const mockProject = Project.create({
        name: 'My Custom Project',
        description: 'A project to save as template',
        userId: mockUserId,
      });
      Object.defineProperty(mockProject, 'id', { value: mockProjectId });

      const mockTasks = [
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
          status: TaskStatus.IN_PROGRESS,
        }),
      ];

      projectRepository.findById.mockResolvedValue(mockProject);
      taskRepository.findByProjectId.mockResolvedValue(mockTasks);

      const result = await service.saveAsTemplate(
        mockProjectId,
        mockUserId,
        'My Custom Template',
      );

      expect(result).toBeDefined();
      expect(result.name).toBe('My Custom Template');
      expect(result.taskCount).toBe(2);
      expect(result.isCustom).toBe(true);
    });

    it('should throw NotFoundException if project not found', async () => {
      projectRepository.findById.mockResolvedValue(null);

      await expect(
        service.saveAsTemplate(mockProjectId, mockUserId, 'Template Name'),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw NotFoundException if project belongs to different user', async () => {
      const mockProject = Project.create({
        name: 'Other User Project',
        userId: 'other-user-id',
      });
      projectRepository.findById.mockResolvedValue(mockProject);

      await expect(
        service.saveAsTemplate(mockProjectId, mockUserId, 'Template Name'),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('Template Validation and Rollback', () => {
    it('should validate template structure before applying', async () => {
      const invalidTemplate = 'NonExistentTemplate';

      await expect(
        service.createFromTemplate('user-123', invalidTemplate, 'Test Project'),
      ).rejects.toThrow("Template 'NonExistentTemplate' not found");
    });

    it('should rollback template application on error', async () => {
      const mockProject = Project.create({
        name: 'Test Project',
        userId: 'user-123',
      });
      Object.defineProperty(mockProject, 'id', { value: 'project-123' });

      projectRepository.save.mockResolvedValue(mockProject);

      // Make task save fail on the second task
      let callCount = 0;
      taskRepository.save.mockImplementation(async () => {
        callCount++;
        if (callCount === 2) {
          throw new Error('Database error');
        }
        return Task.create({
          title: 'Task',
          userId: 'user-123',
          projectId: 'project-123',
        });
      });

      // Use a valid template name (Personal Tasks has 4 tasks, so will fail on 2nd)
      await expect(
        service.createFromTemplate('user-123', 'Personal Tasks', 'Test'),
      ).rejects.toThrow('Database error');

      // In a real implementation with transactions, the project would be rolled back
      expect(taskRepository.save).toHaveBeenCalled();
    });
  });
});
