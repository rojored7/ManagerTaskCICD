import { ChangeTaskStatusUseCase } from './change-task-status.use-case';
import { ITaskRepository } from '../ports/task.repository.interface';
import { Task, TaskStatus } from '../../domain/entities/task.entity';

describe('ChangeTaskStatusUseCase', () => {
  let useCase: ChangeTaskStatusUseCase;
  let mockRepository: jest.Mocked<ITaskRepository>;

  beforeEach(() => {
    mockRepository = {
      findById: jest.fn(),
      findByUserId: jest.fn(),
      save: jest.fn(),
      delete: jest.fn(),
      existsById: jest.fn(),
    };

    useCase = new ChangeTaskStatusUseCase(mockRepository);
  });

  describe('execute', () => {
    const existingTask = Task.create({
      id: 'task-123',
      title: 'Test Task',
      userId: 'user-123',
      status: TaskStatus.TODO,
    });

    it('should change task status successfully', async () => {
      // Arrange
      mockRepository.findById.mockResolvedValueOnce(existingTask);
      mockRepository.save.mockResolvedValueOnce(existingTask);

      // Act
      const result = await useCase.execute(
        'task-123',
        'user-123',
        'IN_PROGRESS',
      );

      // Assert
      expect(result.isSuccess).toBe(true);
      expect(mockRepository.findById).toHaveBeenCalledWith('task-123');
      expect(mockRepository.save).toHaveBeenCalled();
    });

    it('should fail when task not found', async () => {
      // Arrange
      mockRepository.findById.mockResolvedValueOnce(null);

      // Act
      const result = await useCase.execute(
        'task-123',
        'user-123',
        'IN_PROGRESS',
      );

      // Assert
      expect(result.isFailure).toBe(true);
      expect(result.error).toContain('Task not found');
      expect(mockRepository.save).not.toHaveBeenCalled();
    });

    it('should fail when user is not task owner', async () => {
      // Arrange
      mockRepository.findById.mockResolvedValueOnce(existingTask);

      // Act
      const result = await useCase.execute(
        'task-123',
        'different-user',
        'IN_PROGRESS',
      );

      // Assert
      expect(result.isFailure).toBe(true);
      expect(result.error).toContain('permission');
      expect(mockRepository.save).not.toHaveBeenCalled();
    });

    it('should fail when status is invalid', async () => {
      // Arrange
      mockRepository.findById.mockResolvedValueOnce(existingTask);

      // Act
      const result = await useCase.execute('task-123', 'user-123', 'INVALID');

      // Assert
      expect(result.isFailure).toBe(true);
      expect(result.error).toContain('Invalid status');
      expect(mockRepository.save).not.toHaveBeenCalled();
    });

    it('should fail when transition is not allowed', async () => {
      // Arrange
      const doneTask = Task.create({
        id: 'task-123',
        title: 'Test Task',
        userId: 'user-123',
        status: TaskStatus.DONE,
      });
      mockRepository.findById.mockResolvedValueOnce(doneTask);

      // Act
      const result = await useCase.execute('task-123', 'user-123', 'TODO');

      // Assert
      expect(result.isFailure).toBe(true);
      expect(result.error).toContain('Cannot transition');
      expect(mockRepository.save).not.toHaveBeenCalled();
    });

    it('should fail when repository throws error', async () => {
      // Arrange
      const todoTask = Task.create({
        id: 'task-123',
        title: 'Test Task',
        userId: 'user-123',
        status: TaskStatus.TODO,
      });
      mockRepository.findById.mockResolvedValueOnce(todoTask);
      mockRepository.save.mockRejectedValueOnce(new Error('Database error'));

      // Act
      const result = await useCase.execute(
        'task-123',
        'user-123',
        'IN_PROGRESS',
      );

      // Assert
      expect(result.isFailure).toBe(true);
      expect(result.error).toContain('Failed to change task status');
    });
  });
});
