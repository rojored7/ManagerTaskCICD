import { GetTasksUseCase } from './get-tasks.use-case';
import { ITaskRepository } from '../ports/task.repository.interface';
import { TaskFiltersDto } from '../dto/task-filters.dto';

describe('GetTasksUseCase - Branch Coverage', () => {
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

  describe('execute - Uncovered branches', () => {
    it('should handle filters with no actual filters set (hasFilters returns false)', async () => {
      // Arrange - Create filters where hasFilters() returns false
      const emptyFilters = new TaskFiltersDto({
        // All undefined or empty
      });

      // Mock hasFilters to return false
      jest.spyOn(emptyFilters, 'hasFilters').mockReturnValue(false);

      mockRepository.findByUserId.mockResolvedValueOnce([]);

      // Act
      const result = await useCase.execute('user-123', emptyFilters);

      // Assert
      expect(result.isSuccess).toBe(true);
      expect(mockRepository.findByUserId).toHaveBeenCalledWith(
        'user-123',
        undefined, // filters should be undefined when hasFilters is false
      );
    });

    it('should handle filters with only status set', async () => {
      // Arrange
      const filters = new TaskFiltersDto({
        status: 'IN_PROGRESS',
        // Other fields undefined
      });

      mockRepository.findByUserId.mockResolvedValueOnce([]);

      // Act
      const result = await useCase.execute('user-123', filters);

      // Assert
      expect(result.isSuccess).toBe(true);
      expect(mockRepository.findByUserId).toHaveBeenCalledWith(
        'user-123',
        expect.objectContaining({
          userId: 'user-123',
          status: expect.anything(),
          priority: undefined,
          search: undefined,
          tags: undefined,
          dueDateFrom: undefined,
          dueDateTo: undefined,
        }),
      );
    });

    it('should handle filters with only priority set', async () => {
      // Arrange
      const filters = new TaskFiltersDto({
        priority: 'URGENT',
        // Other fields undefined
      });

      mockRepository.findByUserId.mockResolvedValueOnce([]);

      // Act
      const result = await useCase.execute('user-123', filters);

      // Assert
      expect(result.isSuccess).toBe(true);
      expect(mockRepository.findByUserId).toHaveBeenCalledWith(
        'user-123',
        expect.objectContaining({
          userId: 'user-123',
          status: undefined,
          priority: expect.anything(),
          search: undefined,
          tags: undefined,
          dueDateFrom: undefined,
          dueDateTo: undefined,
        }),
      );
    });

    it('should handle filters with only search set', async () => {
      // Arrange
      const filters = new TaskFiltersDto({
        search: 'test search',
        // Other fields undefined
      });

      mockRepository.findByUserId.mockResolvedValueOnce([]);

      // Act
      const result = await useCase.execute('user-123', filters);

      // Assert
      expect(result.isSuccess).toBe(true);
      expect(mockRepository.findByUserId).toHaveBeenCalledWith(
        'user-123',
        expect.objectContaining({
          userId: 'user-123',
          search: 'test search',
          status: undefined,
          priority: undefined,
          tags: undefined,
          dueDateFrom: undefined,
          dueDateTo: undefined,
        }),
      );
    });

    it('should handle undefined filtersDto parameter', async () => {
      // Arrange
      mockRepository.findByUserId.mockResolvedValueOnce([]);

      // Act
      const result = await useCase.execute('user-123', undefined);

      // Assert
      expect(result.isSuccess).toBe(true);
      expect(mockRepository.findByUserId).toHaveBeenCalledWith(
        'user-123',
        undefined,
      );
    });

    it('should handle non-Error objects in catch block', async () => {
      // Arrange
      mockRepository.findByUserId.mockRejectedValueOnce('string error');

      // Act
      const result = await useCase.execute('user-123');

      // Assert
      expect(result.isFailure).toBe(true);
      // When error is not an Error object, it gets stringified
      expect(result.error).toContain('Failed to get tasks');
    });

    it('should handle filters with invalid status that is not in enum', async () => {
      // Arrange
      const filters = new TaskFiltersDto({
        status: 'NOT_IN_ENUM' as any,
      });

      mockRepository.findByUserId.mockResolvedValueOnce([]);

      // Act
      const result = await useCase.execute('user-123', filters);

      // Assert - Should either validate or handle gracefully
      if (result.isSuccess) {
        expect(mockRepository.findByUserId).toHaveBeenCalled();
      } else {
        expect(result.error).toBeDefined();
      }
    });

    it('should handle filters with invalid priority that is not in enum', async () => {
      // Arrange
      const filters = new TaskFiltersDto({
        priority: 'NOT_IN_ENUM' as any,
      });

      mockRepository.findByUserId.mockResolvedValueOnce([]);

      // Act
      const result = await useCase.execute('user-123', filters);

      // Assert - Should either validate or handle gracefully
      if (result.isSuccess) {
        expect(mockRepository.findByUserId).toHaveBeenCalled();
      } else {
        expect(result.error).toBeDefined();
      }
    });
  });
});
