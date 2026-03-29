import { CreateTaskDto } from './create-task.dto';
import { TaskPriority } from '../../domain/entities/task.entity';

describe('CreateTaskDto', () => {
  describe('validation', () => {
    it('should create a valid DTO with required fields', () => {
      // Arrange
      const dto = new CreateTaskDto({
        title: 'Test Task',
        userId: 'user-123',
      });

      // Act
      const errors = dto.validate();

      // Assert
      expect(errors).toHaveLength(0);
      expect(dto.title).toBe('Test Task');
      expect(dto.userId).toBe('user-123');
      expect(dto.description).toBeUndefined();
      expect(dto.priority).toBeUndefined();
      expect(dto.dueDate).toBeUndefined();
      expect(dto.tags).toBeUndefined();
    });

    it('should create a valid DTO with all optional fields', () => {
      // Arrange
      const dueDate = new Date('2024-12-31');
      const dto = new CreateTaskDto({
        title: 'Test Task',
        description: 'Test Description',
        userId: 'user-123',
        priority: 'HIGH' as TaskPriority,
        dueDate,
        tags: ['tag1', 'tag2'],
      });

      // Act
      const errors = dto.validate();

      // Assert
      expect(errors).toHaveLength(0);
      expect(dto.title).toBe('Test Task');
      expect(dto.description).toBe('Test Description');
      expect(dto.userId).toBe('user-123');
      expect(dto.priority).toBe('HIGH');
      expect(dto.dueDate).toEqual(dueDate);
      expect(dto.tags).toEqual(['tag1', 'tag2']);
    });

    it('should fail when title is missing', () => {
      // Arrange
      const dto = new CreateTaskDto({
        title: '',
        userId: 'user-123',
      });

      // Act
      const errors = dto.validate();

      // Assert
      expect(errors).toContain('Title is required');
    });

    it('should fail when title is too short', () => {
      // Arrange
      const dto = new CreateTaskDto({
        title: 'ab',
        userId: 'user-123',
      });

      // Act
      const errors = dto.validate();

      // Assert
      expect(errors).toContain('Title must be between 3 and 200 characters');
    });

    it('should fail when title is too long', () => {
      // Arrange
      const dto = new CreateTaskDto({
        title: 'a'.repeat(201),
        userId: 'user-123',
      });

      // Act
      const errors = dto.validate();

      // Assert
      expect(errors).toContain('Title must be between 3 and 200 characters');
    });

    it('should fail when userId is missing', () => {
      // Arrange
      const dto = new CreateTaskDto({
        title: 'Test Task',
        userId: '',
      });

      // Act
      const errors = dto.validate();

      // Assert
      expect(errors).toContain('User ID is required');
    });

    it('should fail when priority is invalid', () => {
      // Arrange
      const dto = new CreateTaskDto({
        title: 'Test Task',
        userId: 'user-123',
        priority: 'INVALID' as any,
      });

      // Act
      const errors = dto.validate();

      // Assert
      expect(errors).toContain(
        'Priority must be one of: LOW, MEDIUM, HIGH, URGENT',
      );
    });

    it('should fail when tags contain empty strings', () => {
      // Arrange
      const dto = new CreateTaskDto({
        title: 'Test Task',
        userId: 'user-123',
        tags: ['valid', ''],
      });

      // Act
      const errors = dto.validate();

      // Assert
      expect(errors).toContain('Tags cannot contain empty values');
    });

    it('should fail when tags contain strings longer than 30 characters', () => {
      // Arrange
      const dto = new CreateTaskDto({
        title: 'Test Task',
        userId: 'user-123',
        tags: ['valid', 'a'.repeat(31)],
      });

      // Act
      const errors = dto.validate();

      // Assert
      expect(errors).toContain('Each tag must be 30 characters or less');
    });

    it('should return multiple errors when multiple validations fail', () => {
      // Arrange
      const dto = new CreateTaskDto({
        title: '',
        userId: '',
        priority: 'INVALID' as any,
        tags: ['', 'a'.repeat(31)],
      });

      // Act
      const errors = dto.validate();

      // Assert
      expect(errors.length).toBeGreaterThanOrEqual(4);
      expect(errors).toContain('Title is required');
      expect(errors).toContain('User ID is required');
      expect(errors).toContain(
        'Priority must be one of: LOW, MEDIUM, HIGH, URGENT',
      );
      expect(errors).toContain('Tags cannot contain empty values');
    });
  });

  describe('toObject', () => {
    it('should return plain object representation', () => {
      // Arrange
      const dueDate = new Date('2024-12-31');
      const dto = new CreateTaskDto({
        title: 'Test Task',
        description: 'Test Description',
        userId: 'user-123',
        priority: 'HIGH' as TaskPriority,
        dueDate,
        tags: ['tag1', 'tag2'],
      });

      // Act
      const obj = dto.toObject();

      // Assert
      expect(obj).toEqual({
        title: 'Test Task',
        description: 'Test Description',
        userId: 'user-123',
        priority: 'HIGH',
        dueDate,
        tags: ['tag1', 'tag2'],
      });
    });

    it('should exclude undefined optional fields', () => {
      // Arrange
      const dto = new CreateTaskDto({
        title: 'Test Task',
        userId: 'user-123',
      });

      // Act
      const obj = dto.toObject();

      // Assert
      expect(obj).toEqual({
        title: 'Test Task',
        userId: 'user-123',
      });
      expect(obj).not.toHaveProperty('description');
      expect(obj).not.toHaveProperty('priority');
      expect(obj).not.toHaveProperty('dueDate');
      expect(obj).not.toHaveProperty('tags');
    });
  });
});
