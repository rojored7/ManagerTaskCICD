import { TaskMapper } from './task.mapper';
import { TaskEntity } from '../entities/task.entity';
import {
  Task,
  TaskStatus,
  TaskPriority,
} from '../../../domain/entities/task.entity';

describe('TaskMapper', () => {
  describe('toDomain', () => {
    it('should map TaskEntity to Task domain entity', () => {
      // Arrange
      const entity = new TaskEntity();
      entity.id = 'task-123';
      entity.title = 'Test Task';
      entity.description = 'Test description';
      entity.userId = 'user-123';
      entity.status = 'TODO';
      entity.priority = 'MEDIUM';
      entity.dueDate = new Date('2024-12-31');
      entity.tags = 'tag1,tag2,tag3';
      entity.createdAt = new Date('2024-01-01');
      entity.updatedAt = new Date('2024-01-02');

      // Act
      const task = TaskMapper.toDomain(entity);

      // Assert
      expect(task).toBeDefined();
      expect(task.id).toBe('task-123');
      expect(task.title).toBe('Test Task');
      expect(task.description).toBe('Test description');
      expect(task.userId).toBe('user-123');
      expect(task.status).toBe(TaskStatus.TODO);
      expect(task.priority).toBe(TaskPriority.MEDIUM);
      expect(task.dueDate).toEqual(new Date('2024-12-31'));
      expect(task.tags).toEqual(['tag1', 'tag2', 'tag3']);
      expect(task.createdAt).toEqual(new Date('2024-01-01'));
      expect(task.updatedAt).toEqual(new Date('2024-01-02'));
    });

    it('should handle null description', () => {
      // Arrange
      const entity = new TaskEntity();
      entity.id = 'task-456';
      entity.title = 'Task without description';
      entity.description = null;
      entity.userId = 'user-456';
      entity.status = 'IN_PROGRESS';
      entity.priority = 'HIGH';
      entity.dueDate = null;
      entity.tags = '';
      entity.createdAt = new Date();
      entity.updatedAt = new Date();

      // Act
      const task = TaskMapper.toDomain(entity);

      // Assert
      expect(task.description).toBeNull();
      expect(task.dueDate).toBeNull();
      expect(task.tags).toEqual([]);
    });

    it('should handle empty tags', () => {
      // Arrange
      const entity = new TaskEntity();
      entity.id = 'task-789';
      entity.title = 'Task without tags';
      entity.description = null;
      entity.userId = 'user-789';
      entity.status = 'DONE';
      entity.priority = 'LOW';
      entity.dueDate = null;
      entity.tags = '';
      entity.createdAt = new Date();
      entity.updatedAt = new Date();

      // Act
      const task = TaskMapper.toDomain(entity);

      // Assert
      expect(task.tags).toEqual([]);
    });

    it('should handle single tag', () => {
      // Arrange
      const entity = new TaskEntity();
      entity.id = 'task-001';
      entity.title = 'Task with single tag';
      entity.description = 'Description';
      entity.userId = 'user-001';
      entity.status = 'TODO';
      entity.priority = 'URGENT';
      entity.dueDate = new Date();
      entity.tags = 'single-tag';
      entity.createdAt = new Date();
      entity.updatedAt = new Date();

      // Act
      const task = TaskMapper.toDomain(entity);

      // Assert
      expect(task.tags).toEqual(['single-tag']);
    });

    it('should map all status values correctly', () => {
      // Arrange
      const statuses: Array<[string, TaskStatus]> = [
        ['TODO', TaskStatus.TODO],
        ['IN_PROGRESS', TaskStatus.IN_PROGRESS],
        ['DONE', TaskStatus.DONE],
        ['ARCHIVED', TaskStatus.ARCHIVED],
      ];

      statuses.forEach(([entityStatus, domainStatus]) => {
        const entity = new TaskEntity();
        entity.id = `task-status-${entityStatus}`;
        entity.title = `Task with ${entityStatus} status`;
        entity.description = null;
        entity.userId = 'user-status';
        entity.status = entityStatus;
        entity.priority = 'MEDIUM';
        entity.dueDate = null;
        entity.tags = '';
        entity.createdAt = new Date();
        entity.updatedAt = new Date();

        // Act
        const task = TaskMapper.toDomain(entity);

        // Assert
        expect(task.status).toBe(domainStatus);
      });
    });

    it('should map all priority values correctly', () => {
      // Arrange
      const priorities: Array<[string, TaskPriority]> = [
        ['LOW', TaskPriority.LOW],
        ['MEDIUM', TaskPriority.MEDIUM],
        ['HIGH', TaskPriority.HIGH],
        ['URGENT', TaskPriority.URGENT],
      ];

      priorities.forEach(([entityPriority, domainPriority]) => {
        const entity = new TaskEntity();
        entity.id = `task-priority-${entityPriority}`;
        entity.title = `Task with ${entityPriority} priority`;
        entity.description = null;
        entity.userId = 'user-priority';
        entity.status = 'TODO';
        entity.priority = entityPriority;
        entity.dueDate = null;
        entity.tags = '';
        entity.createdAt = new Date();
        entity.updatedAt = new Date();

        // Act
        const task = TaskMapper.toDomain(entity);

        // Assert
        expect(task.priority).toBe(domainPriority);
      });
    });
  });

  describe('toPersistence', () => {
    it('should map Task domain entity to TaskEntity', () => {
      // Arrange
      const task = Task.create({
        id: 'task-123',
        title: 'Test Task',
        description: 'Test description',
        userId: 'user-123',
        status: TaskStatus.TODO,
        priority: TaskPriority.MEDIUM,
        dueDate: new Date('2024-12-31'),
        tags: ['tag1', 'tag2', 'tag3'],
        createdAt: new Date('2024-01-01'),
        updatedAt: new Date('2024-01-02'),
      });

      // Act
      const entity = TaskMapper.toPersistence(task);

      // Assert
      expect(entity).toBeDefined();
      expect(entity.id).toBe('task-123');
      expect(entity.title).toBe('Test Task');
      expect(entity.description).toBe('Test description');
      expect(entity.userId).toBe('user-123');
      expect(entity.status).toBe('TODO');
      expect(entity.priority).toBe('MEDIUM');
      expect(entity.dueDate).toEqual(new Date('2024-12-31'));
      expect(entity.tags).toBe('tag1,tag2,tag3');
      expect(entity.createdAt).toEqual(new Date('2024-01-01'));
      expect(entity.updatedAt).toEqual(new Date('2024-01-02'));
    });

    it('should handle null description and dueDate', () => {
      // Arrange
      const task = Task.create({
        id: 'task-456',
        title: 'Task without optional fields',
        description: null,
        userId: 'user-456',
        status: TaskStatus.IN_PROGRESS,
        priority: TaskPriority.HIGH,
        dueDate: null,
        tags: [],
      });

      // Act
      const entity = TaskMapper.toPersistence(task);

      // Assert
      expect(entity.description).toBeNull();
      expect(entity.dueDate).toBeNull();
      expect(entity.tags).toBe('');
    });

    it('should handle empty tags array', () => {
      // Arrange
      const task = Task.create({
        title: 'Task without tags',
        userId: 'user-789',
        tags: [],
      });

      // Act
      const entity = TaskMapper.toPersistence(task);

      // Assert
      expect(entity.tags).toBe('');
    });

    it('should handle single tag', () => {
      // Arrange
      const task = Task.create({
        title: 'Task with single tag',
        userId: 'user-001',
        tags: ['single-tag'],
      });

      // Act
      const entity = TaskMapper.toPersistence(task);

      // Assert
      expect(entity.tags).toBe('single-tag');
    });

    it('should handle multiple tags with special characters', () => {
      // Arrange
      const task = Task.create({
        title: 'Task with complex tags',
        userId: 'user-002',
        tags: ['bug-fix', 'sprint-2', 'high-priority', 'backend'],
      });

      // Act
      const entity = TaskMapper.toPersistence(task);

      // Assert
      expect(entity.tags).toBe('bug-fix,sprint-2,high-priority,backend');
    });

    it('should preserve all dates', () => {
      // Arrange
      const createdAt = new Date('2024-01-01T10:00:00Z');
      const updatedAt = new Date('2024-01-02T15:30:00Z');
      const dueDate = new Date('2024-12-31T23:59:59Z');

      const task = Task.create({
        title: 'Task with dates',
        userId: 'user-dates',
        dueDate,
        createdAt,
        updatedAt,
      });

      // Act
      const entity = TaskMapper.toPersistence(task);

      // Assert
      expect(entity.createdAt).toEqual(createdAt);
      expect(entity.updatedAt).toEqual(updatedAt);
      expect(entity.dueDate).toEqual(dueDate);
    });

    it('should map all status values to string correctly', () => {
      // Arrange
      const statuses: Array<[TaskStatus, string]> = [
        [TaskStatus.TODO, 'TODO'],
        [TaskStatus.IN_PROGRESS, 'IN_PROGRESS'],
        [TaskStatus.DONE, 'DONE'],
        [TaskStatus.ARCHIVED, 'ARCHIVED'],
      ];

      statuses.forEach(([domainStatus, entityStatus]) => {
        const task = Task.create({
          title: `Task with ${domainStatus} status`,
          userId: 'user-status',
          status: domainStatus,
        });

        // Act
        const entity = TaskMapper.toPersistence(task);

        // Assert
        expect(entity.status).toBe(entityStatus);
      });
    });

    it('should map all priority values to string correctly', () => {
      // Arrange
      const priorities: Array<[TaskPriority, string]> = [
        [TaskPriority.LOW, 'LOW'],
        [TaskPriority.MEDIUM, 'MEDIUM'],
        [TaskPriority.HIGH, 'HIGH'],
        [TaskPriority.URGENT, 'URGENT'],
      ];

      priorities.forEach(([domainPriority, entityPriority]) => {
        const task = Task.create({
          title: `Task with ${domainPriority} priority`,
          userId: 'user-priority',
          priority: domainPriority,
        });

        // Act
        const entity = TaskMapper.toPersistence(task);

        // Assert
        expect(entity.priority).toBe(entityPriority);
      });
    });
  });

  describe('Edge cases', () => {
    it('should handle tags with empty strings when splitting', () => {
      // Arrange
      const entity = new TaskEntity();
      entity.id = 'task-edge-1';
      entity.title = 'Edge case task';
      entity.description = null;
      entity.userId = 'user-edge';
      entity.status = 'TODO';
      entity.priority = 'MEDIUM';
      entity.dueDate = null;
      entity.tags = ',,,'; // Edge case: multiple commas
      entity.createdAt = new Date();
      entity.updatedAt = new Date();

      // Act
      const task = TaskMapper.toDomain(entity);

      // Assert
      expect(task.tags).toEqual([]); // Should filter out empty strings
    });

    it('should handle tags with leading/trailing commas', () => {
      // Arrange
      const entity = new TaskEntity();
      entity.id = 'task-edge-2';
      entity.title = 'Edge case task 2';
      entity.description = null;
      entity.userId = 'user-edge-2';
      entity.status = 'TODO';
      entity.priority = 'MEDIUM';
      entity.dueDate = null;
      entity.tags = ',tag1,tag2,'; // Edge case: leading/trailing commas
      entity.createdAt = new Date();
      entity.updatedAt = new Date();

      // Act
      const task = TaskMapper.toDomain(entity);

      // Assert
      expect(task.tags).toEqual(['tag1', 'tag2']); // Should filter out empty strings
    });

    it('should handle task with maximum allowed title length', () => {
      // Arrange
      const longTitle = 'a'.repeat(200); // Maximum allowed length
      const entity = new TaskEntity();
      entity.id = 'task-max-title';
      entity.title = longTitle;
      entity.description = null;
      entity.userId = 'user-max';
      entity.status = 'TODO';
      entity.priority = 'MEDIUM';
      entity.dueDate = null;
      entity.tags = '';
      entity.createdAt = new Date();
      entity.updatedAt = new Date();

      // Act
      const task = TaskMapper.toDomain(entity);

      // Assert
      expect(task.title).toBe(longTitle);
      expect(task.title.length).toBe(200);
    });
  });
});
