import { TaskCount } from './task-count.vo';
import { TaskStatus } from '../../../task/domain/value-objects/task-status.vo';

describe('TaskCount Value Object', () => {
  describe('create', () => {
    it('should create TaskCount with all zeros when no tasks provided', () => {
      // Act
      const taskCount = TaskCount.create([]);

      // Assert
      expect(taskCount).toBeDefined();
      expect(taskCount.total).toBe(0);
      expect(taskCount.completed).toBe(0);
      expect(taskCount.pending).toBe(0);
      expect(taskCount.byStatus).toEqual({
        [TaskStatus.TODO]: 0,
        [TaskStatus.IN_PROGRESS]: 0,
        [TaskStatus.DONE]: 0,
        [TaskStatus.CANCELLED]: 0,
      });
    });

    it('should correctly count tasks by status', () => {
      // Arrange
      const taskStatuses = [
        TaskStatus.TODO,
        TaskStatus.TODO,
        TaskStatus.IN_PROGRESS,
        TaskStatus.DONE,
        TaskStatus.DONE,
        TaskStatus.DONE,
        TaskStatus.CANCELLED,
      ];

      // Act
      const taskCount = TaskCount.create(taskStatuses);

      // Assert
      expect(taskCount.total).toBe(7);
      expect(taskCount.completed).toBe(3); // DONE tasks
      expect(taskCount.pending).toBe(3); // TODO + IN_PROGRESS
      expect(taskCount.byStatus[TaskStatus.TODO]).toBe(2);
      expect(taskCount.byStatus[TaskStatus.IN_PROGRESS]).toBe(1);
      expect(taskCount.byStatus[TaskStatus.DONE]).toBe(3);
      expect(taskCount.byStatus[TaskStatus.CANCELLED]).toBe(1);
    });

    it('should calculate pending as TODO + IN_PROGRESS', () => {
      // Arrange
      const taskStatuses = [
        TaskStatus.TODO,
        TaskStatus.TODO,
        TaskStatus.TODO,
        TaskStatus.IN_PROGRESS,
        TaskStatus.IN_PROGRESS,
      ];

      // Act
      const taskCount = TaskCount.create(taskStatuses);

      // Assert
      expect(taskCount.pending).toBe(5);
      expect(taskCount.completed).toBe(0);
    });

    it('should calculate completed as DONE only', () => {
      // Arrange
      const taskStatuses = [
        TaskStatus.DONE,
        TaskStatus.DONE,
        TaskStatus.CANCELLED, // Not counted as completed
      ];

      // Act
      const taskCount = TaskCount.create(taskStatuses);

      // Assert
      expect(taskCount.completed).toBe(2);
      expect(taskCount.pending).toBe(0);
    });

    it('should handle single status correctly', () => {
      // Arrange
      const taskStatuses = [TaskStatus.IN_PROGRESS];

      // Act
      const taskCount = TaskCount.create(taskStatuses);

      // Assert
      expect(taskCount.total).toBe(1);
      expect(taskCount.completed).toBe(0);
      expect(taskCount.pending).toBe(1);
      expect(taskCount.byStatus[TaskStatus.IN_PROGRESS]).toBe(1);
    });

    it('should return a copy of byStatus to maintain immutability', () => {
      // Arrange
      const taskCount = TaskCount.create([TaskStatus.TODO, TaskStatus.DONE]);

      // Act
      const byStatus1 = taskCount.byStatus;
      const byStatus2 = taskCount.byStatus;

      // Assert - should be different objects
      expect(byStatus1).not.toBe(byStatus2);
      expect(byStatus1).toEqual(byStatus2);

      // Modifying the returned object shouldn't affect the internal state
      byStatus1[TaskStatus.TODO] = 999;
      expect(taskCount.byStatus[TaskStatus.TODO]).toBe(1); // Original value unchanged
    });
  });

  describe('equals', () => {
    it('should return true for TaskCounts with same values', () => {
      // Arrange
      const taskCount1 = TaskCount.create([TaskStatus.TODO, TaskStatus.DONE]);
      const taskCount2 = TaskCount.create([TaskStatus.TODO, TaskStatus.DONE]);

      // Act & Assert
      expect(taskCount1.equals(taskCount2)).toBe(true);
    });

    it('should return false for TaskCounts with different values', () => {
      // Arrange
      const taskCount1 = TaskCount.create([TaskStatus.TODO]);
      const taskCount2 = TaskCount.create([TaskStatus.DONE]);

      // Act & Assert
      expect(taskCount1.equals(taskCount2)).toBe(false);
    });

    it('should return false when comparing with null', () => {
      // Arrange
      const taskCount = TaskCount.create([]);

      // Act & Assert
      expect(taskCount.equals(null as any)).toBe(false);
    });

    it('should return false when comparing with undefined', () => {
      // Arrange
      const taskCount = TaskCount.create([]);

      // Act & Assert
      expect(taskCount.equals(undefined as any)).toBe(false);
    });
  });

  describe('toJSON', () => {
    it('should serialize to JSON', () => {
      // Arrange
      const taskCount = TaskCount.create([
        TaskStatus.TODO,
        TaskStatus.IN_PROGRESS,
        TaskStatus.DONE,
        TaskStatus.DONE,
        TaskStatus.CANCELLED,
      ]);

      // Act
      const json = taskCount.toJSON();

      // Assert
      expect(json).toEqual({
        total: 5,
        completed: 2,
        pending: 2,
        byStatus: {
          [TaskStatus.TODO]: 1,
          [TaskStatus.IN_PROGRESS]: 1,
          [TaskStatus.DONE]: 2,
          [TaskStatus.CANCELLED]: 1,
        },
      });
    });
  });

  describe('fromJSON', () => {
    it('should deserialize from JSON', () => {
      // Arrange
      const json = {
        total: 5,
        completed: 2,
        pending: 2,
        byStatus: {
          [TaskStatus.TODO]: 1,
          [TaskStatus.IN_PROGRESS]: 1,
          [TaskStatus.DONE]: 2,
          [TaskStatus.CANCELLED]: 1,
        },
      };

      // Act
      const taskCount = TaskCount.fromJSON(json);

      // Assert
      expect(taskCount.total).toBe(5);
      expect(taskCount.completed).toBe(2);
      expect(taskCount.pending).toBe(2);
      expect(taskCount.byStatus).toEqual(json.byStatus);
    });
  });

  describe('getCompletionPercentage', () => {
    it('should return 0 when no tasks', () => {
      // Arrange
      const taskCount = TaskCount.create([]);

      // Act & Assert
      expect(taskCount.getCompletionPercentage()).toBe(0);
    });

    it('should return correct percentage when tasks exist', () => {
      // Arrange
      const taskCount = TaskCount.create([
        TaskStatus.TODO,
        TaskStatus.DONE,
        TaskStatus.DONE,
        TaskStatus.DONE,
      ]);

      // Act & Assert
      expect(taskCount.getCompletionPercentage()).toBe(75); // 3 out of 4
    });

    it('should return 100 when all tasks are done', () => {
      // Arrange
      const taskCount = TaskCount.create([TaskStatus.DONE, TaskStatus.DONE]);

      // Act & Assert
      expect(taskCount.getCompletionPercentage()).toBe(100);
    });

    it('should exclude cancelled tasks from calculation', () => {
      // Arrange
      const taskCount = TaskCount.create([
        TaskStatus.TODO,
        TaskStatus.DONE,
        TaskStatus.CANCELLED, // Not included in total for percentage
      ]);

      // Act & Assert
      // 1 done out of 2 (excluding cancelled)
      expect(taskCount.getCompletionPercentage()).toBe(50);
    });
  });
});
