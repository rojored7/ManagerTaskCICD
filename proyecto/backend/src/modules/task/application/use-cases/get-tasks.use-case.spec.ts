import { GetTasksUseCase } from './get-tasks.use-case';
import { ITaskRepository } from '../ports/task.repository.interface';
import { TaskFiltersDto } from '../dto/task-filters.dto';
import {
  Task,
  TaskStatus,
  TaskPriority,
} from '../../domain/entities/task.entity';

describe('GetTasksUseCase', () => {
  let useCase: GetTasksUseCase;
  let mockRepository: jest.Mocked<ITaskRepository>;

  beforeEach(() => {
    mockRepository = {
      findById: jest.fn(),
      findByUserId: jest.fn(),
      save: jest.fn(),
      delete: jest.fn(),
      existsById: jest.fn(),
    };

    useCase = new GetTasksUseCase(mockRepository);
  });

  describe('execute', () => {
    const mockTasks = [
      Task.create({ id: 'task-1', title: 'Task 1', userId: 'user-123' }),
      Task.create({ id: 'task-2', title: 'Task 2', userId: 'user-123' }),
    ];

    it('should get tasks successfully without filters', async () => {
      // Arrange
      mockRepository.findByUserId.mockResolvedValueOnce(mockTasks);

      // Act
      const result = await useCase.execute('user-123');

      // Assert
      expect(result.isSuccess).toBe(true);
      expect(result.getValue()).toEqual(mockTasks);
      expect(mockRepository.findByUserId).toHaveBeenCalledWith(
        'user-123',
        undefined,
      );
    });

    it('should get tasks successfully with filters', async () => {
      // Arrange
      const filters = new TaskFiltersDto({
        status: 'TODO',
        priority: 'HIGH',
      });
      mockRepository.findByUserId.mockResolvedValueOnce(mockTasks);

      // Act
      const result = await useCase.execute('user-123', filters);

      // Assert
      expect(result.isSuccess).toBe(true);
      expect(result.getValue()).toEqual(mockTasks);
      expect(mockRepository.findByUserId).toHaveBeenCalledWith(
        'user-123',
        expect.objectContaining({
          status: TaskStatus.TODO,
          priority: TaskPriority.HIGH,
        }),
      );
    });

    it('should return empty array when no tasks found', async () => {
      // Arrange
      mockRepository.findByUserId.mockResolvedValueOnce([]);

      // Act
      const result = await useCase.execute('user-123');

      // Assert
      expect(result.isSuccess).toBe(true);
      expect(result.getValue()).toEqual([]);
    });

    it('should fail when filters validation fails', async () => {
      // Arrange
      const filters = new TaskFiltersDto({
        status: 'INVALID' as any,
      });

      // Act
      const result = await useCase.execute('user-123', filters);

      // Assert
      expect(result.isFailure).toBe(true);
      expect(result.error).toContain('Status must be one of');
      expect(mockRepository.findByUserId).not.toHaveBeenCalled();
    });

    it('should fail when repository throws error', async () => {
      // Arrange
      mockRepository.findByUserId.mockRejectedValueOnce(
        new Error('Database error'),
      );

      // Act
      const result = await useCase.execute('user-123');

      // Assert
      expect(result.isFailure).toBe(true);
      expect(result.error).toContain('Failed to get tasks');
    });
  });
});
