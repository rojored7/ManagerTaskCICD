import { CreateTaskUseCase } from './create-task.use-case';
import { ITaskRepository } from '../ports/task.repository.interface';
import { CreateTaskDto } from '../dto/create-task.dto';
import { Task, TaskPriority } from '../../domain/entities/task.entity';

describe('CreateTaskUseCase', () => {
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

  describe('execute', () => {
    it('should create task successfully with required fields only', async () => {
      // Arrange
      const dto = new CreateTaskDto({
        title: 'Test Task',
        userId: 'user-123',
      });

      const expectedTask = Task.create({
        title: 'Test Task',
        userId: 'user-123',
      });

      mockRepository.save.mockResolvedValueOnce(expectedTask);

      // Act
      const result = await useCase.execute(dto);

      // Assert
      expect(result.isSuccess).toBe(true);
      expect(result.getValue()).toBeDefined();
      expect(result.getValue().title).toBe('Test Task');
      expect(result.getValue().userId).toBe('user-123');
      expect(mockRepository.save).toHaveBeenCalledTimes(1);
      expect(mockRepository.save).toHaveBeenCalledWith(
        expect.objectContaining({
          title: 'Test Task',
          userId: 'user-123',
        }),
      );
    });

    it('should create task successfully with all optional fields', async () => {
      // Arrange
      const dueDate = new Date('2024-12-31');
      const dto = new CreateTaskDto({
        title: 'Complex Task',
        description: 'Task Description',
        userId: 'user-123',
        priority: 'HIGH',
        dueDate,
        tags: ['tag1', 'tag2'],
      });

      const expectedTask = Task.create({
        title: 'Complex Task',
        description: 'Task Description',
        userId: 'user-123',
        priority: TaskPriority.HIGH,
        dueDate,
        tags: ['tag1', 'tag2'],
      });

      mockRepository.save.mockResolvedValueOnce(expectedTask);

      // Act
      const result = await useCase.execute(dto);

      // Assert
      expect(result.isSuccess).toBe(true);
      expect(result.getValue()).toBeDefined();
      expect(result.getValue().title).toBe('Complex Task');
      expect(result.getValue().description).toBe('Task Description');
      expect(result.getValue().priority).toBe(TaskPriority.HIGH);
      expect(result.getValue().dueDate).toEqual(dueDate);
      expect(result.getValue().tags).toEqual(['tag1', 'tag2']);
      expect(mockRepository.save).toHaveBeenCalledTimes(1);
    });

    it('should fail when DTO validation fails', async () => {
      // Arrange
      const dto = new CreateTaskDto({
        title: '', // Invalid: empty title
        userId: 'user-123',
      });

      // Act
      const result = await useCase.execute(dto);

      // Assert
      expect(result.isFailure).toBe(true);
      expect(result.error).toContain('Title is required');
      expect(mockRepository.save).not.toHaveBeenCalled();
    });

    it('should fail when domain validation fails', async () => {
      // Arrange
      const dto = new CreateTaskDto({
        title: 'ab', // Too short
        userId: 'user-123',
      });

      // Act
      const result = await useCase.execute(dto);

      // Assert
      expect(result.isFailure).toBe(true);
      expect(result.error).toContain(
        'Title must be between 3 and 200 characters',
      );
      expect(mockRepository.save).not.toHaveBeenCalled();
    });

    it('should fail when repository throws error', async () => {
      // Arrange
      const dto = new CreateTaskDto({
        title: 'Test Task',
        userId: 'user-123',
      });

      const repositoryError = new Error('Database connection failed');
      mockRepository.save.mockRejectedValueOnce(repositoryError);

      // Act
      const result = await useCase.execute(dto);

      // Assert
      expect(result.isFailure).toBe(true);
      expect(result.error).toContain('Failed to create task');
      expect(result.error).toContain('Database connection failed');
      expect(mockRepository.save).toHaveBeenCalledTimes(1);
    });

    it('should handle DTO with invalid priority gracefully', async () => {
      // Arrange
      const dto = new CreateTaskDto({
        title: 'Test Task',
        userId: 'user-123',
        priority: 'INVALID' as any,
      });

      // Act
      const result = await useCase.execute(dto);

      // Assert
      expect(result.isFailure).toBe(true);
      expect(result.error).toContain('Priority must be one of');
      expect(mockRepository.save).not.toHaveBeenCalled();
    });

    it('should handle DTO with invalid tags', async () => {
      // Arrange
      const dto = new CreateTaskDto({
        title: 'Test Task',
        userId: 'user-123',
        tags: ['valid', '', 'a'.repeat(31)],
      });

      // Act
      const result = await useCase.execute(dto);

      // Assert
      expect(result.isFailure).toBe(true);
      expect(result.error).toContain('Tags cannot contain empty values');
      expect(mockRepository.save).not.toHaveBeenCalled();
    });

    it('should return the saved task from repository', async () => {
      // Arrange
      const dto = new CreateTaskDto({
        title: 'Test Task',
        userId: 'user-123',
      });

      const savedTask = Task.create({
        id: 'task-456',
        title: 'Test Task',
        userId: 'user-123',
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      mockRepository.save.mockResolvedValueOnce(savedTask);

      // Act
      const result = await useCase.execute(dto);

      // Assert
      expect(result.isSuccess).toBe(true);
      expect(result.getValue().id).toBe('task-456');
      expect(result.getValue()).toBe(savedTask);
    });

    it('should handle multiple validation errors', async () => {
      // Arrange
      const dto = new CreateTaskDto({
        title: '',
        userId: '',
        priority: 'INVALID' as any,
        tags: [''],
      });

      // Act
      const result = await useCase.execute(dto);

      // Assert
      expect(result.isFailure).toBe(true);
      expect(result.error).toBeDefined();
      // Should contain at least one validation error
      expect(result.error.length).toBeGreaterThan(0);
      expect(mockRepository.save).not.toHaveBeenCalled();
    });

    it('should map priority string to TaskPriority enum', async () => {
      // Arrange
      const dto = new CreateTaskDto({
        title: 'Test Task',
        userId: 'user-123',
        priority: 'URGENT',
      });

      const expectedTask = Task.create({
        title: 'Test Task',
        userId: 'user-123',
        priority: TaskPriority.URGENT,
      });

      mockRepository.save.mockResolvedValueOnce(expectedTask);

      // Act
      const result = await useCase.execute(dto);

      // Assert
      expect(result.isSuccess).toBe(true);
      expect(result.getValue().priority).toBe(TaskPriority.URGENT);
      expect(mockRepository.save).toHaveBeenCalledWith(
        expect.objectContaining({
          priority: TaskPriority.URGENT,
        }),
      );
    });
  });
});
