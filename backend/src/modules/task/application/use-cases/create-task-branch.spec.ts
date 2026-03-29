import { CreateTaskUseCase } from './create-task.use-case';
import { ITaskRepository } from '../ports/task.repository.interface';
import { CreateTaskDto } from '../dto/create-task.dto';
import { Task } from '../../domain/entities/task.entity';

describe('CreateTaskUseCase - Branch Coverage', () => {
  let useCase: CreateTaskUseCase;
  let mockRepository: jest.Mocked<ITaskRepository>;

  beforeEach(() => {
    mockRepository = {
      findById: jest.fn(),
      findByUserId: jest.fn(),
      save: jest.fn(),
      delete: jest.fn(),
      existsById: jest.fn(),
    };

    useCase = new CreateTaskUseCase(mockRepository);
  });

  describe('execute - domain validation error branches', () => {
    it('should handle domain validation errors containing "Title"', async () => {
      // Arrange
      const dto = new CreateTaskDto({
        title: 'Test Task',
        userId: 'user-123',
      });

      // Mock repository to throw domain validation error
      const domainError = new Error('Title is required for task');
      mockRepository.save.mockRejectedValueOnce(domainError);

      // Act
      const result = await useCase.execute(dto);

      // Assert
      expect(result.isFailure).toBe(true);
      expect(result.error).toBe('Title is required for task');
    });

    it('should handle domain validation errors containing "User ID"', async () => {
      // Arrange
      const dto = new CreateTaskDto({
        title: 'Test Task',
        userId: 'user-123',
      });

      // Mock repository to throw domain validation error
      const domainError = new Error('User ID is required');
      mockRepository.save.mockRejectedValueOnce(domainError);

      // Act
      const result = await useCase.execute(dto);

      // Assert
      expect(result.isFailure).toBe(true);
      expect(result.error).toBe('User ID is required');
    });

    it('should handle domain validation errors containing "Tag"', async () => {
      // Arrange
      const dto = new CreateTaskDto({
        title: 'Test Task',
        userId: 'user-123',
        tags: ['test'],
      });

      // Mock repository to throw domain validation error
      const domainError = new Error('Tag must be between 1 and 30 characters');
      mockRepository.save.mockRejectedValueOnce(domainError);

      // Act
      const result = await useCase.execute(dto);

      // Assert
      expect(result.isFailure).toBe(true);
      expect(result.error).toBe('Tag must be between 1 and 30 characters');
    });

    it('should handle non-domain errors as generic failures', async () => {
      // Arrange
      const dto = new CreateTaskDto({
        title: 'Test Task',
        userId: 'user-123',
      });

      // Mock repository to throw a non-domain error (doesn't contain Title/User ID/Tag)
      const genericError = new Error('Network timeout');
      mockRepository.save.mockRejectedValueOnce(genericError);

      // Act
      const result = await useCase.execute(dto);

      // Assert
      expect(result.isFailure).toBe(true);
      expect(result.error).toBe('Failed to create task: Network timeout');
    });
  });
});
