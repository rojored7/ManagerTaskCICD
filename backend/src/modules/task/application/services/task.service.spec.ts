import { TaskService } from './task.service';
import { CreateTaskUseCase } from '../use-cases/create-task.use-case';
import { UpdateTaskUseCase } from '../use-cases/update-task.use-case';
import { DeleteTaskUseCase } from '../use-cases/delete-task.use-case';
import { GetTasksUseCase } from '../use-cases/get-tasks.use-case';
import { ChangeTaskStatusUseCase } from '../use-cases/change-task-status.use-case';
import { CreateTaskDto } from '../dto/create-task.dto';
import { UpdateTaskDto } from '../dto/update-task.dto';
import { TaskFiltersDto } from '../dto/task-filters.dto';
import { Task } from '../../domain/entities/task.entity';
import { Result } from '../../../common/core/result';
import { ITaskRepository } from '../ports/task.repository.interface';

describe('TaskService', () => {
  let service: TaskService;
  let mockCreateTaskUseCase: jest.Mocked<CreateTaskUseCase>;
  let mockUpdateTaskUseCase: jest.Mocked<UpdateTaskUseCase>;
  let mockDeleteTaskUseCase: jest.Mocked<DeleteTaskUseCase>;
  let mockGetTasksUseCase: jest.Mocked<GetTasksUseCase>;
  let mockChangeTaskStatusUseCase: jest.Mocked<ChangeTaskStatusUseCase>;
  let mockRepository: jest.Mocked<ITaskRepository>;

  beforeEach(() => {
    mockRepository = {
      findById: jest.fn(),
      findByUserId: jest.fn(),
      save: jest.fn(),
      delete: jest.fn(),
      existsById: jest.fn(),
    };

    mockCreateTaskUseCase = {
      execute: jest.fn(),
    } as any;

    mockUpdateTaskUseCase = {
      execute: jest.fn(),
    } as any;

    mockDeleteTaskUseCase = {
      execute: jest.fn(),
    } as any;

    mockGetTasksUseCase = {
      execute: jest.fn(),
    } as any;

    mockChangeTaskStatusUseCase = {
      execute: jest.fn(),
    } as any;

    service = new TaskService(
      mockCreateTaskUseCase,
      mockUpdateTaskUseCase,
      mockDeleteTaskUseCase,
      mockGetTasksUseCase,
      mockChangeTaskStatusUseCase,
      mockRepository,
    );
  });

  describe('createTask', () => {
    it('should delegate to CreateTaskUseCase', async () => {
      // Arrange
      const dto = new CreateTaskDto({ title: 'Test', userId: 'user-123' });
      const task = Task.create({ title: 'Test', userId: 'user-123' });
      const expectedResult = Result.ok(task);
      mockCreateTaskUseCase.execute.mockResolvedValueOnce(expectedResult);

      // Act
      const result = await service.createTask(dto);

      // Assert
      expect(result).toBe(expectedResult);
      expect(mockCreateTaskUseCase.execute).toHaveBeenCalledWith(dto);
    });
  });

  describe('updateTask', () => {
    it('should delegate to UpdateTaskUseCase', async () => {
      // Arrange
      const dto = new UpdateTaskDto({ title: 'Updated' });
      const task = Task.create({ title: 'Updated', userId: 'user-123' });
      const expectedResult = Result.ok(task);
      mockUpdateTaskUseCase.execute.mockResolvedValueOnce(expectedResult);

      // Act
      const result = await service.updateTask('task-123', 'user-123', dto);

      // Assert
      expect(result).toBe(expectedResult);
      expect(mockUpdateTaskUseCase.execute).toHaveBeenCalledWith(
        'task-123',
        'user-123',
        dto,
      );
    });
  });

  describe('deleteTask', () => {
    it('should delegate to DeleteTaskUseCase', async () => {
      // Arrange
      const expectedResult = Result.ok<void>();
      mockDeleteTaskUseCase.execute.mockResolvedValueOnce(expectedResult);

      // Act
      const result = await service.deleteTask('task-123', 'user-123');

      // Assert
      expect(result).toBe(expectedResult);
      expect(mockDeleteTaskUseCase.execute).toHaveBeenCalledWith(
        'task-123',
        'user-123',
      );
    });
  });

  describe('getTasks', () => {
    it('should delegate to GetTasksUseCase without filters', async () => {
      // Arrange
      const tasks = [Task.create({ title: 'Test', userId: 'user-123' })];
      const expectedResult = Result.ok(tasks);
      mockGetTasksUseCase.execute.mockResolvedValueOnce(expectedResult);

      // Act
      const result = await service.getTasks('user-123');

      // Assert
      expect(result).toBe(expectedResult);
      expect(mockGetTasksUseCase.execute).toHaveBeenCalledWith(
        'user-123',
        undefined,
      );
    });

    it('should delegate to GetTasksUseCase with filters', async () => {
      // Arrange
      const filters = new TaskFiltersDto({ status: 'TODO' });
      const tasks = [Task.create({ title: 'Test', userId: 'user-123' })];
      const expectedResult = Result.ok(tasks);
      mockGetTasksUseCase.execute.mockResolvedValueOnce(expectedResult);

      // Act
      const result = await service.getTasks('user-123', filters);

      // Assert
      expect(result).toBe(expectedResult);
      expect(mockGetTasksUseCase.execute).toHaveBeenCalledWith(
        'user-123',
        filters,
      );
    });
  });

  describe('getTaskById', () => {
    it('should return task successfully', async () => {
      // Arrange
      const task = Task.create({
        id: 'task-123',
        title: 'Test',
        userId: 'user-123',
      });
      mockRepository.findById.mockResolvedValueOnce(task);

      // Act
      const result = await service.getTaskById('task-123', 'user-123');

      // Assert
      expect(result.isSuccess).toBe(true);
      expect(result.getValue()).toBe(task);
      expect(mockRepository.findById).toHaveBeenCalledWith('task-123');
    });

    it('should fail when task not found', async () => {
      // Arrange
      mockRepository.findById.mockResolvedValueOnce(null);

      // Act
      const result = await service.getTaskById('task-123', 'user-123');

      // Assert
      expect(result.isFailure).toBe(true);
      expect(result.error).toContain('Task not found');
    });

    it('should fail when user is not task owner', async () => {
      // Arrange
      const task = Task.create({
        id: 'task-123',
        title: 'Test',
        userId: 'different-user',
      });
      mockRepository.findById.mockResolvedValueOnce(task);

      // Act
      const result = await service.getTaskById('task-123', 'user-123');

      // Assert
      expect(result.isFailure).toBe(true);
      expect(result.error).toContain('permission');
    });
  });

  describe('changeStatus', () => {
    it('should delegate to ChangeTaskStatusUseCase', async () => {
      // Arrange
      const task = Task.create({ title: 'Test', userId: 'user-123' });
      const expectedResult = Result.ok(task);
      mockChangeTaskStatusUseCase.execute.mockResolvedValueOnce(expectedResult);

      // Act
      const result = await service.changeStatus(
        'task-123',
        'user-123',
        'IN_PROGRESS',
      );

      // Assert
      expect(result).toBe(expectedResult);
      expect(mockChangeTaskStatusUseCase.execute).toHaveBeenCalledWith(
        'task-123',
        'user-123',
        'IN_PROGRESS',
      );
    });
  });

  describe('addTag', () => {
    it('should add tag successfully', async () => {
      // Arrange
      const task = Task.create({
        id: 'task-123',
        title: 'Test',
        userId: 'user-123',
      });
      mockRepository.findById.mockResolvedValueOnce(task);
      mockRepository.save.mockResolvedValueOnce(task);

      // Act
      const result = await service.addTag('task-123', 'user-123', 'new-tag');

      // Assert
      expect(result.isSuccess).toBe(true);
      expect(mockRepository.save).toHaveBeenCalled();
    });

    it('should fail when task not found', async () => {
      // Arrange
      mockRepository.findById.mockResolvedValueOnce(null);

      // Act
      const result = await service.addTag('task-123', 'user-123', 'new-tag');

      // Assert
      expect(result.isFailure).toBe(true);
      expect(result.error).toContain('Task not found');
    });

    it('should fail when user is not task owner', async () => {
      // Arrange
      const task = Task.create({
        id: 'task-123',
        title: 'Test',
        userId: 'different-user',
      });
      mockRepository.findById.mockResolvedValueOnce(task);

      // Act
      const result = await service.addTag('task-123', 'user-123', 'new-tag');

      // Assert
      expect(result.isFailure).toBe(true);
      expect(result.error).toContain('permission');
    });
  });

  describe('removeTag', () => {
    it('should remove tag successfully', async () => {
      // Arrange
      const task = Task.create({
        id: 'task-123',
        title: 'Test',
        userId: 'user-123',
        tags: ['tag1', 'tag2'],
      });
      mockRepository.findById.mockResolvedValueOnce(task);
      mockRepository.save.mockResolvedValueOnce(task);

      // Act
      const result = await service.removeTag('task-123', 'user-123', 'tag1');

      // Assert
      expect(result.isSuccess).toBe(true);
      expect(mockRepository.save).toHaveBeenCalled();
    });

    it('should fail when task not found', async () => {
      // Arrange
      mockRepository.findById.mockResolvedValueOnce(null);

      // Act
      const result = await service.removeTag('task-123', 'user-123', 'tag1');

      // Assert
      expect(result.isFailure).toBe(true);
      expect(result.error).toContain('Task not found');
    });

    it('should fail when user is not task owner', async () => {
      // Arrange
      const task = Task.create({
        id: 'task-123',
        title: 'Test',
        userId: 'different-user',
      });
      mockRepository.findById.mockResolvedValueOnce(task);

      // Act
      const result = await service.removeTag('task-123', 'user-123', 'tag1');

      // Assert
      expect(result.isFailure).toBe(true);
      expect(result.error).toContain('permission');
    });
  });
});
