import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { TaskController } from './task.controller';
import { TaskService } from '../../application/services/task.service';
import { CreateTaskApiDto } from '../dto/create-task-api.dto';
import { UpdateTaskApiDto } from '../dto/update-task-api.dto';
import { TaskQueryDto } from '../dto/task-query.dto';
import { Result } from '../../../common/core/result';
import { TaskStatus } from '../../domain/value-objects/task-status.vo';
import { TaskPriority } from '../../domain/value-objects/task-priority.vo';

describe('TaskController', () => {
  let controller: TaskController;
  let taskService: jest.Mocked<TaskService>;

  const mockUser = { id: 'user-123', userId: 'user-123' };

  const mockTask = {
    id: 'task-123',
    title: 'Test Task',
    description: 'Test Description',
    userId: 'user-123',
    status: 'TODO',
    priority: 'MEDIUM',
    dueDate: new Date('2024-12-31T23:59:59Z'),
    tags: ['urgent', 'important'],
    createdAt: new Date('2024-01-01T00:00:00Z'),
    updatedAt: new Date('2024-01-02T00:00:00Z'),
  };

  beforeEach(async () => {
    const mockTaskService = {
      createTask: jest.fn(),
      getTasks: jest.fn(),
      getTaskById: jest.fn(),
      updateTask: jest.fn(),
      deleteTask: jest.fn(),
      changeStatus: jest.fn(),
      addTag: jest.fn(),
      removeTag: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [TaskController],
      providers: [
        {
          provide: TaskService,
          useValue: mockTaskService,
        },
      ],
    }).compile();

    controller = module.get<TaskController>(TaskController);
    taskService = module.get(TaskService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('createTask', () => {
    it('should create a task successfully', async () => {
      // Arrange
      const dto: CreateTaskApiDto = {
        title: 'New Task',
        description: 'New Description',
        priority: 'HIGH',
        dueDate: '2024-12-31T23:59:59Z',
        tags: ['urgent'],
      };

      taskService.createTask.mockResolvedValue(Result.ok(mockTask));

      // Act
      const result = await controller.createTask(mockUser, dto);

      // Assert
      expect(result).toBeDefined();
      expect(result.title).toBe('Test Task');
      expect(taskService.createTask).toHaveBeenCalledWith(
        expect.objectContaining({
          title: 'New Task',
          description: 'New Description',
          userId: 'user-123',
          priority: 'HIGH',
          dueDate: new Date('2024-12-31T23:59:59Z'),
          tags: ['urgent'],
        }),
      );
    });

    it('should create task with minimal fields', async () => {
      // Arrange
      const dto: CreateTaskApiDto = {
        title: 'Minimal Task',
      };

      taskService.createTask.mockResolvedValue(Result.ok(mockTask));

      // Act
      const result = await controller.createTask(mockUser, dto);

      // Assert
      expect(result).toBeDefined();
      expect(taskService.createTask).toHaveBeenCalledWith(
        expect.objectContaining({
          title: 'Minimal Task',
          description: undefined,
          userId: 'user-123',
          priority: undefined,
          dueDate: undefined,
          tags: undefined,
        }),
      );
    });

    it('should throw BadRequestException when creation fails', async () => {
      // Arrange
      const dto: CreateTaskApiDto = {
        title: 'Invalid Task',
      };

      taskService.createTask.mockResolvedValue(
        Result.fail('Title is required'),
      );

      // Act & Assert
      await expect(controller.createTask(mockUser, dto)).rejects.toThrow(
        new BadRequestException('Title is required'),
      );
    });
  });

  describe('getTasks', () => {
    it('should get all tasks for user', async () => {
      // Arrange
      const query: TaskQueryDto = {};
      const tasks = [mockTask, { ...mockTask, id: 'task-456' }];

      taskService.getTasks.mockResolvedValue(Result.ok(tasks));

      // Act
      const result = await controller.getTasks(mockUser, query);

      // Assert
      expect(result).toHaveLength(2);
      expect(result[0].id).toBe('task-123');
      expect(taskService.getTasks).toHaveBeenCalledWith(
        'user-123',
        expect.objectContaining({
          status: undefined,
          priority: undefined,
          search: undefined,
          tags: undefined,
          dueDateFrom: undefined,
          dueDateTo: undefined,
        }),
      );
    });

    it('should get tasks with filters', async () => {
      // Arrange
      const query: TaskQueryDto = {
        status: 'TODO',
        priority: 'HIGH',
        search: 'test',
        tags: ['urgent'],
        dueDateFrom: '2024-01-01T00:00:00Z',
        dueDateTo: '2024-12-31T23:59:59Z',
      };

      taskService.getTasks.mockResolvedValue(Result.ok([mockTask]));

      // Act
      const result = await controller.getTasks(mockUser, query);

      // Assert
      expect(result).toHaveLength(1);
      expect(taskService.getTasks).toHaveBeenCalledWith(
        'user-123',
        expect.objectContaining({
          status: 'TODO',
          priority: 'HIGH',
          search: 'test',
          tags: ['urgent'],
          dueDateFrom: new Date('2024-01-01T00:00:00Z'),
          dueDateTo: new Date('2024-12-31T23:59:59Z'),
        }),
      );
    });

    it('should handle empty result', async () => {
      // Arrange
      const query: TaskQueryDto = {};

      taskService.getTasks.mockResolvedValue(Result.ok([]));

      // Act
      const result = await controller.getTasks(mockUser, query);

      // Assert
      expect(result).toEqual([]);
    });

    it('should throw BadRequestException when query fails', async () => {
      // Arrange
      const query: TaskQueryDto = {};

      taskService.getTasks.mockResolvedValue(Result.fail('Database error'));

      // Act & Assert
      await expect(controller.getTasks(mockUser, query)).rejects.toThrow(
        new BadRequestException('Database error'),
      );
    });
  });

  describe('getTaskById', () => {
    it('should get task by id successfully', async () => {
      // Arrange
      taskService.getTaskById.mockResolvedValue(Result.ok(mockTask));

      // Act
      const result = await controller.getTaskById(mockUser, 'task-123');

      // Assert
      expect(result.id).toBe('task-123');
      expect(taskService.getTaskById).toHaveBeenCalledWith(
        'task-123',
        'user-123',
      );
    });

    it('should throw NotFoundException when task not found', async () => {
      // Arrange
      taskService.getTaskById.mockResolvedValue(Result.fail('Task not found'));

      // Act & Assert
      await expect(
        controller.getTaskById(mockUser, 'task-999'),
      ).rejects.toThrow(new NotFoundException('Task not found'));
    });
  });

  describe('updateTask', () => {
    it('should update task successfully', async () => {
      // Arrange
      const dto: UpdateTaskApiDto = {
        title: 'Updated Title',
        description: 'Updated Description',
        priority: 'URGENT',
        dueDate: '2024-12-31T23:59:59Z',
      };

      const updatedTask = {
        ...mockTask,
        title: 'Updated Title',
        description: 'Updated Description',
        priority: 'URGENT',
        dueDate: new Date('2024-12-31T23:59:59Z'),
      };
      taskService.updateTask.mockResolvedValue(Result.ok(updatedTask));

      // Act
      const result = await controller.updateTask(mockUser, 'task-123', dto);

      // Assert
      expect(result).toBeDefined();
      expect(taskService.updateTask).toHaveBeenCalledWith(
        'task-123',
        'user-123',
        expect.objectContaining({
          title: 'Updated Title',
          description: 'Updated Description',
          priority: 'URGENT',
          dueDate: new Date('2024-12-31T23:59:59Z'),
        }),
      );
    });

    it('should update task with partial fields', async () => {
      // Arrange
      const dto: UpdateTaskApiDto = {
        title: 'Only Title Updated',
      };

      const updatedTask = { ...mockTask, title: 'Only Title Updated' };
      taskService.updateTask.mockResolvedValue(Result.ok(updatedTask));

      // Act
      const result = await controller.updateTask(mockUser, 'task-123', dto);

      // Assert
      expect(result).toBeDefined();
      expect(taskService.updateTask).toHaveBeenCalledWith(
        'task-123',
        'user-123',
        expect.objectContaining({
          title: 'Only Title Updated',
          description: undefined,
          priority: undefined,
          dueDate: undefined,
        }),
      );
    });

    it('should throw BadRequestException when update fails', async () => {
      // Arrange
      const dto: UpdateTaskApiDto = {
        title: 'Invalid',
      };

      taskService.updateTask.mockResolvedValue(Result.fail('Title too short'));

      // Act & Assert
      await expect(
        controller.updateTask(mockUser, 'task-123', dto),
      ).rejects.toThrow(new BadRequestException('Title too short'));
    });
  });

  describe('changeStatus', () => {
    it('should change task status successfully', async () => {
      // Arrange
      const updatedTask = { ...mockTask, status: 'IN_PROGRESS' };
      taskService.changeStatus.mockResolvedValue(Result.ok(updatedTask));

      // Act
      const result = await controller.changeStatus(
        mockUser,
        'task-123',
        'IN_PROGRESS',
      );

      // Assert
      expect(result.status).toBe('IN_PROGRESS');
      expect(taskService.changeStatus).toHaveBeenCalledWith(
        'task-123',
        'user-123',
        'IN_PROGRESS',
      );
    });

    it('should handle all status transitions', async () => {
      const statuses = ['TODO', 'IN_PROGRESS', 'DONE', 'ARCHIVED'];

      for (const status of statuses) {
        // Arrange
        const updatedTask = { ...mockTask, status };
        taskService.changeStatus.mockResolvedValue(Result.ok(updatedTask));

        // Act
        const result = await controller.changeStatus(
          mockUser,
          'task-123',
          status,
        );

        // Assert
        expect(result.status).toBe(status);
      }
    });

    it('should throw BadRequestException for invalid transition', async () => {
      // Arrange
      taskService.changeStatus.mockResolvedValue(
        Result.fail('Invalid status transition'),
      );

      // Act & Assert
      await expect(
        controller.changeStatus(mockUser, 'task-123', 'INVALID'),
      ).rejects.toThrow(new BadRequestException('Invalid status transition'));
    });
  });

  describe('addTag', () => {
    it('should add tag successfully', async () => {
      // Arrange
      const updatedTask = {
        ...mockTask,
        tags: [...mockTask.tags, 'new-tag'],
      };
      taskService.addTag.mockResolvedValue(Result.ok(updatedTask));

      // Act
      const result = await controller.addTag(mockUser, 'task-123', 'new-tag');

      // Assert
      expect(result.tags).toContain('new-tag');
      expect(taskService.addTag).toHaveBeenCalledWith(
        'task-123',
        'user-123',
        'new-tag',
      );
    });

    it('should handle duplicate tag', async () => {
      // Arrange
      taskService.addTag.mockResolvedValue(Result.fail('Tag already exists'));

      // Act & Assert
      await expect(
        controller.addTag(mockUser, 'task-123', 'duplicate'),
      ).rejects.toThrow(new BadRequestException('Tag already exists'));
    });
  });

  describe('removeTag', () => {
    it('should remove tag successfully', async () => {
      // Arrange
      const updatedTask = {
        ...mockTask,
        tags: ['important'], // 'urgent' removed
      };
      taskService.removeTag.mockResolvedValue(Result.ok(updatedTask));

      // Act
      const result = await controller.removeTag(mockUser, 'task-123', 'urgent');

      // Assert
      expect(result.tags).not.toContain('urgent');
      expect(taskService.removeTag).toHaveBeenCalledWith(
        'task-123',
        'user-123',
        'urgent',
      );
    });

    it('should handle non-existent tag', async () => {
      // Arrange
      taskService.removeTag.mockResolvedValue(Result.fail('Tag not found'));

      // Act & Assert
      await expect(
        controller.removeTag(mockUser, 'task-123', 'nonexistent'),
      ).rejects.toThrow(new BadRequestException('Tag not found'));
    });
  });

  describe('deleteTask', () => {
    it('should delete task successfully', async () => {
      // Arrange
      taskService.deleteTask.mockResolvedValue(Result.ok(undefined));

      // Act
      await controller.deleteTask(mockUser, 'task-123');

      // Assert
      expect(taskService.deleteTask).toHaveBeenCalledWith(
        'task-123',
        'user-123',
      );
    });

    it('should throw BadRequestException when delete fails', async () => {
      // Arrange
      taskService.deleteTask.mockResolvedValue(
        Result.fail('Cannot delete task with subtasks'),
      );

      // Act & Assert
      await expect(controller.deleteTask(mockUser, 'task-123')).rejects.toThrow(
        new BadRequestException('Cannot delete task with subtasks'),
      );
    });

    it('should handle task not found during deletion', async () => {
      // Arrange
      taskService.deleteTask.mockResolvedValue(Result.fail('Task not found'));

      // Act & Assert
      await expect(controller.deleteTask(mockUser, 'task-999')).rejects.toThrow(
        new BadRequestException('Task not found'),
      );
    });
  });

  describe('edge cases', () => {
    it('should handle null user gracefully', async () => {
      // Arrange
      const dto: CreateTaskApiDto = { title: 'Test' };
      taskService.createTask.mockResolvedValue(Result.ok(mockTask));

      // Act
      const result = await controller.createTask({ id: null } as any, dto);

      // Assert
      expect(taskService.createTask).toHaveBeenCalledWith(
        expect.objectContaining({
          title: 'Test',
          description: undefined,
          userId: null,
          priority: undefined,
          dueDate: undefined,
          tags: undefined,
        }),
      );
    });

    it('should handle service errors properly', async () => {
      // Arrange
      const dto: CreateTaskApiDto = { title: 'Test' };
      taskService.createTask.mockRejectedValue(
        new Error('Database connection failed'),
      );

      // Act & Assert
      await expect(controller.createTask(mockUser, dto)).rejects.toThrow(
        'Database connection failed',
      );
    });
  });
});
