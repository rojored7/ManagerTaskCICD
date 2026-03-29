import { UpdateTaskDto } from './update-task.dto';
import { TaskPriority } from '../../domain/entities/task.entity';

describe('UpdateTaskDto', () => {
  describe('validation', () => {
    it('should create a valid DTO with no fields (empty update)', () => {
      // Arrange
      const dto = new UpdateTaskDto({});

      // Act
      const errors = dto.validate();

      // Assert
      expect(errors).toHaveLength(0);
      expect(dto.title).toBeUndefined();
      expect(dto.description).toBeUndefined();
      expect(dto.priority).toBeUndefined();
      expect(dto.dueDate).toBeUndefined();
    });

    it('should create a valid DTO with title only', () => {
      // Arrange
      const dto = new UpdateTaskDto({
        title: 'Updated Task',
      });

      // Act
      const errors = dto.validate();

      // Assert
      expect(errors).toHaveLength(0);
      expect(dto.title).toBe('Updated Task');
      expect(dto.description).toBeUndefined();
      expect(dto.priority).toBeUndefined();
      expect(dto.dueDate).toBeUndefined();
    });

    it('should create a valid DTO with all fields', () => {
      // Arrange
      const dueDate = new Date('2024-12-31');
      const dto = new UpdateTaskDto({
        title: 'Updated Task',
        description: 'Updated Description',
        priority: 'HIGH' as TaskPriority,
        dueDate,
      });

      // Act
      const errors = dto.validate();

      // Assert
      expect(errors).toHaveLength(0);
      expect(dto.title).toBe('Updated Task');
      expect(dto.description).toBe('Updated Description');
      expect(dto.priority).toBe('HIGH');
      expect(dto.dueDate).toEqual(dueDate);
    });

    it('should allow null description', () => {
      // Arrange
      const dto = new UpdateTaskDto({
        description: null,
      });

      // Act
      const errors = dto.validate();

      // Assert
      expect(errors).toHaveLength(0);
      expect(dto.description).toBeNull();
    });

    it('should allow null dueDate', () => {
      // Arrange
      const dto = new UpdateTaskDto({
        dueDate: null,
      });

      // Act
      const errors = dto.validate();

      // Assert
      expect(errors).toHaveLength(0);
      expect(dto.dueDate).toBeNull();
    });

    it('should fail when title is empty string', () => {
      // Arrange
      const dto = new UpdateTaskDto({
        title: '',
      });

      // Act
      const errors = dto.validate();

      // Assert
      expect(errors).toContain('Title cannot be empty');
    });

    it('should fail when title is too short', () => {
      // Arrange
      const dto = new UpdateTaskDto({
        title: 'ab',
      });

      // Act
      const errors = dto.validate();

      // Assert
      expect(errors).toContain('Title must be between 3 and 200 characters');
    });

    it('should fail when title is too long', () => {
      // Arrange
      const dto = new UpdateTaskDto({
        title: 'a'.repeat(201),
      });

      // Act
      const errors = dto.validate();

      // Assert
      expect(errors).toContain('Title must be between 3 and 200 characters');
    });

    it('should fail when priority is invalid', () => {
      // Arrange
      const dto = new UpdateTaskDto({
        priority: 'INVALID' as any,
      });

      // Act
      const errors = dto.validate();

      // Assert
      expect(errors).toContain(
        'Priority must be one of: LOW, MEDIUM, HIGH, URGENT',
      );
    });

    it('should return multiple errors when multiple validations fail', () => {
      // Arrange
      const dto = new UpdateTaskDto({
        title: '',
        priority: 'INVALID' as any,
      });

      // Act
      const errors = dto.validate();

      // Assert
      expect(errors.length).toBeGreaterThanOrEqual(2);
      expect(errors).toContain('Title cannot be empty');
      expect(errors).toContain(
        'Priority must be one of: LOW, MEDIUM, HIGH, URGENT',
      );
    });
  });

  describe('hasChanges', () => {
    it('should return false for empty DTO', () => {
      // Arrange
      const dto = new UpdateTaskDto({});

      // Act & Assert
      expect(dto.hasChanges()).toBe(false);
    });

    it('should return true when title is provided', () => {
      // Arrange
      const dto = new UpdateTaskDto({ title: 'New Title' });

      // Act & Assert
      expect(dto.hasChanges()).toBe(true);
    });

    it('should return true when description is provided', () => {
      // Arrange
      const dto = new UpdateTaskDto({ description: 'New Description' });

      // Act & Assert
      expect(dto.hasChanges()).toBe(true);
    });

    it('should return true when description is null', () => {
      // Arrange
      const dto = new UpdateTaskDto({ description: null });

      // Act & Assert
      expect(dto.hasChanges()).toBe(true);
    });

    it('should return true when priority is provided', () => {
      // Arrange
      const dto = new UpdateTaskDto({ priority: 'HIGH' as TaskPriority });

      // Act & Assert
      expect(dto.hasChanges()).toBe(true);
    });

    it('should return true when dueDate is provided', () => {
      // Arrange
      const dto = new UpdateTaskDto({ dueDate: new Date() });

      // Act & Assert
      expect(dto.hasChanges()).toBe(true);
    });

    it('should return true when dueDate is null', () => {
      // Arrange
      const dto = new UpdateTaskDto({ dueDate: null });

      // Act & Assert
      expect(dto.hasChanges()).toBe(true);
    });
  });

  describe('toObject', () => {
    it('should return plain object representation with defined fields only', () => {
      // Arrange
      const dueDate = new Date('2024-12-31');
      const dto = new UpdateTaskDto({
        title: 'Updated Task',
        description: 'Updated Description',
        priority: 'HIGH' as TaskPriority,
        dueDate,
      });

      // Act
      const obj = dto.toObject();

      // Assert
      expect(obj).toEqual({
        title: 'Updated Task',
        description: 'Updated Description',
        priority: 'HIGH',
        dueDate,
      });
    });

    it('should include null values in object', () => {
      // Arrange
      const dto = new UpdateTaskDto({
        title: 'Updated Task',
        description: null,
        dueDate: null,
      });

      // Act
      const obj = dto.toObject();

      // Assert
      expect(obj).toEqual({
        title: 'Updated Task',
        description: null,
        dueDate: null,
      });
      expect(obj).toHaveProperty('description');
      expect(obj).toHaveProperty('dueDate');
    });

    it('should exclude undefined fields', () => {
      // Arrange
      const dto = new UpdateTaskDto({
        title: 'Updated Task',
      });

      // Act
      const obj = dto.toObject();

      // Assert
      expect(obj).toEqual({
        title: 'Updated Task',
      });
      expect(obj).not.toHaveProperty('description');
      expect(obj).not.toHaveProperty('priority');
      expect(obj).not.toHaveProperty('dueDate');
    });

    it('should return empty object for DTO with no fields', () => {
      // Arrange
      const dto = new UpdateTaskDto({});

      // Act
      const obj = dto.toObject();

      // Assert
      expect(obj).toEqual({});
      expect(Object.keys(obj)).toHaveLength(0);
    });
  });
});
