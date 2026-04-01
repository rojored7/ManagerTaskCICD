import { DeleteTaskUseCase } from './delete-task.use-case';
import { ITaskRepository } from '../ports/task.repository.interface';
import { Task } from '../../domain/entities/task.entity';

describe('DeleteTaskUseCase', () => {
  let useCase: DeleteTaskUseCase;
  let mockRepository: jest.Mocked<ITaskRepository>;

  beforeEach(() => {
    mockRepository = {
      findById: jest.fn(),
      findByUserId: jest.fn(),
      save: jest.fn(),
      delete: jest.fn(),
      existsById: jest.fn(),
    };

    useCase = new DeleteTaskUseCase(mockRepository);
  });

  describe('execute', () => {
    const existingTask = Task.create({
      id: 'task-123',
      title: 'Task to Delete',
      userId: 'user-123',
    });

    it('should delete task successfully', async () => {
      // Arrange
      mockRepository.findById.mockResolvedValueOnce(existingTask);
      mockRepository.delete.mockResolvedValueOnce();

      // Act
      const result = await useCase.execute('task-123', 'user-123');

      // Assert
      expect(result.isSuccess).toBe(true);
      expect(mockRepository.findById).toHaveBeenCalledWith('task-123');
      expect(mockRepository.delete).toHaveBeenCalledWith('task-123');
    });

    it('should fail when task not found', async () => {
      // Arrange
      mockRepository.findById.mockResolvedValueOnce(null);

      // Act
      const result = await useCase.execute('task-123', 'user-123');

      // Assert
      expect(result.isFailure).toBe(true);
      expect(result.error).toContain('Task not found');
      expect(mockRepository.delete).not.toHaveBeenCalled();
    });

    it('should fail when user is not task owner', async () => {
      // Arrange
      mockRepository.findById.mockResolvedValueOnce(existingTask);

      // Act
      const result = await useCase.execute('task-123', 'different-user');

      // Assert
      expect(result.isFailure).toBe(true);
      expect(result.error).toContain('permission');
      expect(mockRepository.delete).not.toHaveBeenCalled();
    });

    it('should fail when repository throws error', async () => {
      // Arrange
      mockRepository.findById.mockResolvedValueOnce(existingTask);
      mockRepository.delete.mockRejectedValueOnce(new Error('Database error'));

      // Act
      const result = await useCase.execute('task-123', 'user-123');

      // Assert
      expect(result.isFailure).toBe(true);
      expect(result.error).toContain('Failed to delete task');
    });
  });
});
