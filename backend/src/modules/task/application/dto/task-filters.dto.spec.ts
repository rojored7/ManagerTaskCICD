import { TaskFiltersDto } from './task-filters.dto';
import { TaskStatus, TaskPriority } from '../../domain/entities/task.entity';

describe('TaskFiltersDto', () => {
  describe('validation', () => {
    it('should create a valid DTO with no filters', () => {
      // Arrange
      const dto = new TaskFiltersDto({});

      // Act
      const errors = dto.validate();

      // Assert
      expect(errors).toHaveLength(0);
      expect(dto.status).toBeUndefined();
      expect(dto.priority).toBeUndefined();
      expect(dto.search).toBeUndefined();
      expect(dto.tags).toBeUndefined();
      expect(dto.dueDateFrom).toBeUndefined();
      expect(dto.dueDateTo).toBeUndefined();
    });

    it('should create a valid DTO with status filter', () => {
      // Arrange
      const dto = new TaskFiltersDto({
        status: 'TODO' as TaskStatus,
      });

      // Act
      const errors = dto.validate();

      // Assert
      expect(errors).toHaveLength(0);
      expect(dto.status).toBe('TODO');
    });

    it('should create a valid DTO with priority filter', () => {
      // Arrange
      const dto = new TaskFiltersDto({
        priority: 'HIGH' as TaskPriority,
      });

      // Act
      const errors = dto.validate();

      // Assert
      expect(errors).toHaveLength(0);
      expect(dto.priority).toBe('HIGH');
    });

    it('should create a valid DTO with search filter', () => {
      // Arrange
      const dto = new TaskFiltersDto({
        search: 'test query',
      });

      // Act
      const errors = dto.validate();

      // Assert
      expect(errors).toHaveLength(0);
      expect(dto.search).toBe('test query');
    });

    it('should create a valid DTO with tags filter', () => {
      // Arrange
      const dto = new TaskFiltersDto({
        tags: ['tag1', 'tag2'],
      });

      // Act
      const errors = dto.validate();

      // Assert
      expect(errors).toHaveLength(0);
      expect(dto.tags).toEqual(['tag1', 'tag2']);
    });

    it('should create a valid DTO with date range filter', () => {
      // Arrange
      const fromDate = new Date('2024-01-01');
      const toDate = new Date('2024-12-31');
      const dto = new TaskFiltersDto({
        dueDateFrom: fromDate,
        dueDateTo: toDate,
      });

      // Act
      const errors = dto.validate();

      // Assert
      expect(errors).toHaveLength(0);
      expect(dto.dueDateFrom).toEqual(fromDate);
      expect(dto.dueDateTo).toEqual(toDate);
    });

    it('should create a valid DTO with all filters', () => {
      // Arrange
      const fromDate = new Date('2024-01-01');
      const toDate = new Date('2024-12-31');
      const dto = new TaskFiltersDto({
        status: 'IN_PROGRESS' as TaskStatus,
        priority: 'URGENT' as TaskPriority,
        search: 'important',
        tags: ['work', 'urgent'],
        dueDateFrom: fromDate,
        dueDateTo: toDate,
      });

      // Act
      const errors = dto.validate();

      // Assert
      expect(errors).toHaveLength(0);
      expect(dto.status).toBe('IN_PROGRESS');
      expect(dto.priority).toBe('URGENT');
      expect(dto.search).toBe('important');
      expect(dto.tags).toEqual(['work', 'urgent']);
      expect(dto.dueDateFrom).toEqual(fromDate);
      expect(dto.dueDateTo).toEqual(toDate);
    });

    it('should fail when status is invalid', () => {
      // Arrange
      const dto = new TaskFiltersDto({
        status: 'INVALID' as any,
      });

      // Act
      const errors = dto.validate();

      // Assert
      expect(errors).toContain(
        'Status must be one of: TODO, IN_PROGRESS, DONE, ARCHIVED',
      );
    });

    it('should fail when priority is invalid', () => {
      // Arrange
      const dto = new TaskFiltersDto({
        priority: 'INVALID' as any,
      });

      // Act
      const errors = dto.validate();

      // Assert
      expect(errors).toContain(
        'Priority must be one of: LOW, MEDIUM, HIGH, URGENT',
      );
    });

    it('should fail when search is empty', () => {
      // Arrange
      const dto = new TaskFiltersDto({
        search: '',
      });

      // Act
      const errors = dto.validate();

      // Assert
      expect(errors).toContain('Search term cannot be empty');
    });

    it('should fail when search is too long', () => {
      // Arrange
      const dto = new TaskFiltersDto({
        search: 'a'.repeat(101),
      });

      // Act
      const errors = dto.validate();

      // Assert
      expect(errors).toContain('Search term must be 100 characters or less');
    });

    it('should fail when tags is empty array', () => {
      // Arrange
      const dto = new TaskFiltersDto({
        tags: [],
      });

      // Act
      const errors = dto.validate();

      // Assert
      expect(errors).toContain('At least one tag must be provided');
    });

    it('should fail when tags contain empty strings', () => {
      // Arrange
      const dto = new TaskFiltersDto({
        tags: ['valid', ''],
      });

      // Act
      const errors = dto.validate();

      // Assert
      expect(errors).toContain('Tags cannot contain empty values');
    });

    it('should fail when tags contain strings longer than 30 characters', () => {
      // Arrange
      const dto = new TaskFiltersDto({
        tags: ['valid', 'a'.repeat(31)],
      });

      // Act
      const errors = dto.validate();

      // Assert
      expect(errors).toContain('Each tag must be 30 characters or less');
    });

    it('should fail when dueDateTo is before dueDateFrom', () => {
      // Arrange
      const fromDate = new Date('2024-12-31');
      const toDate = new Date('2024-01-01');
      const dto = new TaskFiltersDto({
        dueDateFrom: fromDate,
        dueDateTo: toDate,
      });

      // Act
      const errors = dto.validate();

      // Assert
      expect(errors).toContain(
        'Due date range is invalid: from date must be before to date',
      );
    });

    it('should allow dueDateFrom and dueDateTo to be the same', () => {
      // Arrange
      const date = new Date('2024-06-15');
      const dto = new TaskFiltersDto({
        dueDateFrom: date,
        dueDateTo: date,
      });

      // Act
      const errors = dto.validate();

      // Assert
      expect(errors).toHaveLength(0);
    });

    it('should return multiple errors when multiple validations fail', () => {
      // Arrange
      const dto = new TaskFiltersDto({
        status: 'INVALID' as any,
        priority: 'INVALID' as any,
        search: '',
        tags: [],
        dueDateFrom: new Date('2024-12-31'),
        dueDateTo: new Date('2024-01-01'),
      });

      // Act
      const errors = dto.validate();

      // Assert
      expect(errors.length).toBeGreaterThanOrEqual(5);
      expect(errors).toContain(
        'Status must be one of: TODO, IN_PROGRESS, DONE, ARCHIVED',
      );
      expect(errors).toContain(
        'Priority must be one of: LOW, MEDIUM, HIGH, URGENT',
      );
      expect(errors).toContain('Search term cannot be empty');
      expect(errors).toContain('At least one tag must be provided');
      expect(errors).toContain(
        'Due date range is invalid: from date must be before to date',
      );
    });
  });

  describe('hasFilters', () => {
    it('should return false for DTO with no filters', () => {
      // Arrange
      const dto = new TaskFiltersDto({});

      // Act & Assert
      expect(dto.hasFilters()).toBe(false);
    });

    it('should return true when status is provided', () => {
      // Arrange
      const dto = new TaskFiltersDto({ status: 'TODO' as TaskStatus });

      // Act & Assert
      expect(dto.hasFilters()).toBe(true);
    });

    it('should return true when priority is provided', () => {
      // Arrange
      const dto = new TaskFiltersDto({ priority: 'HIGH' as TaskPriority });

      // Act & Assert
      expect(dto.hasFilters()).toBe(true);
    });

    it('should return true when search is provided', () => {
      // Arrange
      const dto = new TaskFiltersDto({ search: 'test' });

      // Act & Assert
      expect(dto.hasFilters()).toBe(true);
    });

    it('should return true when tags are provided', () => {
      // Arrange
      const dto = new TaskFiltersDto({ tags: ['tag1'] });

      // Act & Assert
      expect(dto.hasFilters()).toBe(true);
    });

    it('should return true when dueDateFrom is provided', () => {
      // Arrange
      const dto = new TaskFiltersDto({ dueDateFrom: new Date() });

      // Act & Assert
      expect(dto.hasFilters()).toBe(true);
    });

    it('should return true when dueDateTo is provided', () => {
      // Arrange
      const dto = new TaskFiltersDto({ dueDateTo: new Date() });

      // Act & Assert
      expect(dto.hasFilters()).toBe(true);
    });
  });

  describe('toObject', () => {
    it('should return plain object representation with defined fields only', () => {
      // Arrange
      const fromDate = new Date('2024-01-01');
      const toDate = new Date('2024-12-31');
      const dto = new TaskFiltersDto({
        status: 'IN_PROGRESS' as TaskStatus,
        priority: 'HIGH' as TaskPriority,
        search: 'test',
        tags: ['tag1', 'tag2'],
        dueDateFrom: fromDate,
        dueDateTo: toDate,
      });

      // Act
      const obj = dto.toObject();

      // Assert
      expect(obj).toEqual({
        status: 'IN_PROGRESS',
        priority: 'HIGH',
        search: 'test',
        tags: ['tag1', 'tag2'],
        dueDateFrom: fromDate,
        dueDateTo: toDate,
      });
    });

    it('should exclude undefined fields', () => {
      // Arrange
      const dto = new TaskFiltersDto({
        status: 'TODO' as TaskStatus,
        search: 'test',
      });

      // Act
      const obj = dto.toObject();

      // Assert
      expect(obj).toEqual({
        status: 'TODO',
        search: 'test',
      });
      expect(obj).not.toHaveProperty('priority');
      expect(obj).not.toHaveProperty('tags');
      expect(obj).not.toHaveProperty('dueDateFrom');
      expect(obj).not.toHaveProperty('dueDateTo');
    });

    it('should return empty object for DTO with no filters', () => {
      // Arrange
      const dto = new TaskFiltersDto({});

      // Act
      const obj = dto.toObject();

      // Assert
      expect(obj).toEqual({});
      expect(Object.keys(obj)).toHaveLength(0);
    });
  });
});
