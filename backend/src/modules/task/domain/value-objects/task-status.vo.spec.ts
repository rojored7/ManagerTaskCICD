import { TaskStatusValueObject as TaskStatus } from './task-status.vo';

describe('TaskStatus Value Object', () => {
  describe('create', () => {
    it('should create a TODO status by default', () => {
      // Act
      const status = TaskStatus.create();

      // Assert
      expect(status.value).toBe('TODO');
      expect(status.isTodo()).toBe(true);
      expect(status.isInProgress()).toBe(false);
      expect(status.isDone()).toBe(false);
      expect(status.isCancelled()).toBe(false);
    });

    it('should create a status with specified value', () => {
      // Act
      const status = TaskStatus.create('IN_PROGRESS');

      // Assert
      expect(status.value).toBe('IN_PROGRESS');
      expect(status.isTodo()).toBe(false);
      expect(status.isInProgress()).toBe(true);
      expect(status.isDone()).toBe(false);
      expect(status.isCancelled()).toBe(false);
    });

    it('should create all valid status types', () => {
      // Act & Assert
      expect(TaskStatus.create('TODO').value).toBe('TODO');
      expect(TaskStatus.create('IN_PROGRESS').value).toBe('IN_PROGRESS');
      expect(TaskStatus.create('DONE').value).toBe('DONE');
      expect(TaskStatus.create('CANCELLED').value).toBe('CANCELLED');
    });

    it('should fail when creating with invalid status', () => {
      // Act & Assert
      // @ts-expect-error - Testing invalid input
      expect(() => TaskStatus.create('INVALID')).toThrow(
        'Invalid task status: INVALID',
      );
    });
  });

  describe('canTransitionTo', () => {
    describe('from TODO', () => {
      let status: TaskStatus;

      beforeEach(() => {
        status = TaskStatus.create('TODO');
      });

      it('should allow transition to IN_PROGRESS', () => {
        expect(status.canTransitionTo('IN_PROGRESS')).toBe(true);
      });

      it('should not allow direct transition to DONE', () => {
        expect(status.canTransitionTo('DONE')).toBe(false);
      });

      it('should allow transition to CANCELLED', () => {
        expect(status.canTransitionTo('CANCELLED')).toBe(true);
      });

      it('should allow transition to same state (TODO)', () => {
        expect(status.canTransitionTo('TODO')).toBe(true);
      });
    });

    describe('from IN_PROGRESS', () => {
      let status: TaskStatus;

      beforeEach(() => {
        status = TaskStatus.create('IN_PROGRESS');
      });

      it('should allow transition to TODO', () => {
        expect(status.canTransitionTo('TODO')).toBe(true);
      });

      it('should allow transition to DONE', () => {
        expect(status.canTransitionTo('DONE')).toBe(true);
      });

      it('should allow transition to CANCELLED', () => {
        expect(status.canTransitionTo('CANCELLED')).toBe(true);
      });

      it('should allow transition to same state', () => {
        expect(status.canTransitionTo('IN_PROGRESS')).toBe(true);
      });
    });

    describe('from DONE', () => {
      let status: TaskStatus;

      beforeEach(() => {
        status = TaskStatus.create('DONE');
      });

      it('should not allow transition to TODO', () => {
        expect(status.canTransitionTo('TODO')).toBe(false);
      });

      it('should not allow transition to IN_PROGRESS', () => {
        expect(status.canTransitionTo('IN_PROGRESS')).toBe(false);
      });

      it('should not allow transition to CANCELLED', () => {
        expect(status.canTransitionTo('CANCELLED')).toBe(false);
      });

      it('should allow transition to same state', () => {
        expect(status.canTransitionTo('DONE')).toBe(true);
      });
    });

    describe('from CANCELLED', () => {
      let status: TaskStatus;

      beforeEach(() => {
        status = TaskStatus.create('CANCELLED');
      });

      it('should allow transition to TODO', () => {
        expect(status.canTransitionTo('TODO')).toBe(true);
      });

      it('should not allow transition to IN_PROGRESS', () => {
        expect(status.canTransitionTo('IN_PROGRESS')).toBe(false);
      });

      it('should not allow transition to DONE', () => {
        expect(status.canTransitionTo('DONE')).toBe(false);
      });

      it('should allow transition to same state (CANCELLED)', () => {
        expect(status.canTransitionTo('CANCELLED')).toBe(true);
      });
    });
  });

  describe('transition', () => {
    it('should successfully transition from TODO to IN_PROGRESS', () => {
      // Arrange
      const status = TaskStatus.create('TODO');

      // Act
      const newStatus = status.transition('IN_PROGRESS');

      // Assert
      expect(newStatus.value).toBe('IN_PROGRESS');
      expect(newStatus).not.toBe(status); // Should be immutable
    });

    it('should fail when attempting invalid transition from TODO to DONE', () => {
      // Arrange
      const status = TaskStatus.create('TODO');

      // Act & Assert
      expect(() => status.transition('DONE')).toThrow(
        'Cannot transition from TODO to DONE',
      );
    });

    it('should successfully transition from TODO to CANCELLED', () => {
      // Act & Assert
      expect(TaskStatus.create('TODO').transition('CANCELLED').value).toBe(
        'CANCELLED',
      );
    });

    it('should successfully transition from IN_PROGRESS to CANCELLED', () => {
      // Act & Assert
      expect(
        TaskStatus.create('IN_PROGRESS').transition('CANCELLED').value,
      ).toBe('CANCELLED');
    });

    it('should successfully transition from CANCELLED back to TODO', () => {
      // Act & Assert
      expect(TaskStatus.create('CANCELLED').transition('TODO').value).toBe(
        'TODO',
      );
    });
  });

  describe('equals', () => {
    it('should return true for same status values', () => {
      // Arrange
      const status1 = TaskStatus.create('TODO');
      const status2 = TaskStatus.create('TODO');

      // Assert
      expect(status1.equals(status2)).toBe(true);
    });

    it('should return false for different status values', () => {
      // Arrange
      const status1 = TaskStatus.create('TODO');
      const status2 = TaskStatus.create('IN_PROGRESS');

      // Assert
      expect(status1.equals(status2)).toBe(false);
    });
  });

  describe('toString', () => {
    it('should return the string value of the status', () => {
      // Arrange
      const status = TaskStatus.create('IN_PROGRESS');

      // Assert
      expect(status.toString()).toBe('IN_PROGRESS');
    });
  });

  describe('static methods', () => {
    it('should provide TODO status', () => {
      const status = TaskStatus.TODO();
      expect(status.value).toBe('TODO');
    });

    it('should provide IN_PROGRESS status', () => {
      const status = TaskStatus.IN_PROGRESS();
      expect(status.value).toBe('IN_PROGRESS');
    });

    it('should provide DONE status', () => {
      const status = TaskStatus.DONE();
      expect(status.value).toBe('DONE');
    });

    it('should provide CANCELLED status', () => {
      const status = TaskStatus.CANCELLED();
      expect(status.value).toBe('CANCELLED');
    });
  });

  describe('fromString', () => {
    it('should create status from valid string', () => {
      expect(TaskStatus.fromString('TODO').value).toBe('TODO');
      expect(TaskStatus.fromString('IN_PROGRESS').value).toBe('IN_PROGRESS');
      expect(TaskStatus.fromString('DONE').value).toBe('DONE');
      expect(TaskStatus.fromString('CANCELLED').value).toBe('CANCELLED');
    });

    it('should handle case-insensitive strings', () => {
      expect(TaskStatus.fromString('todo').value).toBe('TODO');
      expect(TaskStatus.fromString('in_progress').value).toBe('IN_PROGRESS');
      expect(TaskStatus.fromString('Done').value).toBe('DONE');
      expect(TaskStatus.fromString('cancelled').value).toBe('CANCELLED');
    });

    it('should fail for invalid string', () => {
      expect(() => TaskStatus.fromString('invalid')).toThrow(
        'Invalid task status: invalid',
      );
    });
  });
});
