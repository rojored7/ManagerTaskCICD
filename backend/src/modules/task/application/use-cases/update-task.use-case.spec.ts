import { UpdateTaskUseCase } from './update-task.use-case';
import { ITaskRepository } from '../ports/task.repository.interface';
import { UpdateTaskDto } from '../dto/update-task.dto';
import { Task, TaskPriority } from '../../domain/entities/task.entity';

describe('UpdateTaskUseCase', () => {
  let useCase: UpdateTaskUseCase;
  let mockRepository: jest.Mocked<ITaskRepository>;

  beforeEach(() => {
    mockRepository = {
      findById: jest.fn(),
      findByUserId: jest.fn(),
      save: jest.fn(),
      delete: jest.fn(),
      existsById: jest.fn(),
    };

    useCase = new UpdateTaskUseCase(mockRepository);
  });

  describe('execute', () => {
    const existingTask = Task.create({
      id: 'task-123',
      title: 'Original Task',
      description: 'Original Description',
      userId: 'user-123',
      priority: TaskPriority.MEDIUM,
    });

    it('should update task successfully with title', async () => {
      // Arrange
      const dto = new UpdateTaskDto({ title: 'Updated Title' });
      mockRepository.findById.mockResolvedValueOnce(existingTask);
      mockRepository.save.mockResolvedValueOnce(existingTask);

      // Act
      const result = await useCase.execute('task-123', 'user-123', dto);

      // Assert
      expect(result.isSuccess).toBe(true);
      expect(mockRepository.findById).toHaveBeenCalledWith('task-123');
      expect(mockRepository.save).toHaveBeenCalled();
    });

    it('should update task successfully with all fields', async () => {
      // Arrange
      const dueDate = new Date('2024-12-31');
      const dto = new UpdateTaskDto({
        title: 'Updated Title',
        description: 'Updated Description',
        priority: 'HIGH',
        dueDate,
      });
      mockRepository.findById.mockResolvedValueOnce(existingTask);
      mockRepository.save.mockResolvedValueOnce(existingTask);

      // Act
      const result = await useCase.execute('task-123', 'user-123', dto);

      // Assert
      expect(result.isSuccess).toBe(true);
      expect(mockRepository.save).toHaveBeenCalled();
    });

    it('should fail when task not found', async () => {
      // Arrange
      const dto = new UpdateTaskDto({ title: 'Updated Title' });
      mockRepository.findById.mockResolvedValueOnce(null);

      // Act
      const result = await useCase.execute('task-123', 'user-123', dto);

      // Assert
      expect(result.isFailure).toBe(true);
      expect(result.error).toContain('Task not found');
      expect(mockRepository.save).not.toHaveBeenCalled();
    });

    it('should fail when user is not task owner', async () => {
      // Arrange
      const dto = new UpdateTaskDto({ title: 'Updated Title' });
      mockRepository.findById.mockResolvedValueOnce(existingTask);

      // Act
      const result = await useCase.execute('task-123', 'different-user', dto);

      // Assert
      expect(result.isFailure).toBe(true);
      expect(result.error).toContain('permission');
      expect(mockRepository.save).not.toHaveBeenCalled();
    });

    it('should fail when DTO has no changes', async () => {
      // Arrange
      const dto = new UpdateTaskDto({});
      mockRepository.findById.mockResolvedValueOnce(existingTask);

      // Act
      const result = await useCase.execute('task-123', 'user-123', dto);

      // Assert
      expect(result.isFailure).toBe(true);
      expect(result.error).toContain('No updates provided');
      expect(mockRepository.save).not.toHaveBeenCalled();
    });

    it('should fail when DTO validation fails', async () => {
      // Arrange
      const dto = new UpdateTaskDto({ title: '' });

      // Act
      const result = await useCase.execute('task-123', 'user-123', dto);

      // Assert
      expect(result.isFailure).toBe(true);
      expect(result.error).toContain('Title cannot be empty');
      expect(mockRepository.findById).not.toHaveBeenCalled();
    });

    it('should fail when repository throws error', async () => {
      // Arrange
      const dto = new UpdateTaskDto({ title: 'Updated Title' });
      mockRepository.findById.mockResolvedValueOnce(existingTask);
      mockRepository.save.mockRejectedValueOnce(new Error('Database error'));

      // Act
      const result = await useCase.execute('task-123', 'user-123', dto);

      // Assert
      expect(result.isFailure).toBe(true);
      expect(result.error).toContain('Failed to update task');
    });
  });
});
