import { TaskPriority } from './task-priority.vo';

describe('TaskPriority Value Object', () => {
  describe('create', () => {
    it('should create a MEDIUM priority by default', () => {
      // Act
      const priority = TaskPriority.create();

      // Assert
      expect(priority.value).toBe('MEDIUM');
      expect(priority.isLow()).toBe(false);
      expect(priority.isMedium()).toBe(true);
      expect(priority.isHigh()).toBe(false);
      expect(priority.isUrgent()).toBe(false);
    });

    it('should create a priority with specified value', () => {
      // Act
      const priority = TaskPriority.create('HIGH');

      // Assert
      expect(priority.value).toBe('HIGH');
      expect(priority.isHigh()).toBe(true);
    });

    it('should create all valid priority types', () => {
      // Act & Assert
      expect(TaskPriority.create('LOW').value).toBe('LOW');
      expect(TaskPriority.create('MEDIUM').value).toBe('MEDIUM');
      expect(TaskPriority.create('HIGH').value).toBe('HIGH');
      expect(TaskPriority.create('URGENT').value).toBe('URGENT');
    });

    it('should fail when creating with invalid priority', () => {
      // Act & Assert
      // @ts-expect-error - Testing invalid input
      expect(() => TaskPriority.create('INVALID')).toThrow(
        'Invalid task priority: INVALID',
      );
    });
  });

  describe('getNumericValue', () => {
    it('should return correct numeric values for priorities', () => {
      expect(TaskPriority.create('LOW').getNumericValue()).toBe(1);
      expect(TaskPriority.create('MEDIUM').getNumericValue()).toBe(2);
      expect(TaskPriority.create('HIGH').getNumericValue()).toBe(3);
      expect(TaskPriority.create('URGENT').getNumericValue()).toBe(4);
    });
  });

  describe('comparison methods', () => {
    describe('isHigherThan', () => {
      it('should correctly compare priorities', () => {
        const low = TaskPriority.create('LOW');
        const medium = TaskPriority.create('MEDIUM');
        const high = TaskPriority.create('HIGH');
        const urgent = TaskPriority.create('URGENT');

        expect(medium.isHigherThan(low)).toBe(true);
        expect(high.isHigherThan(medium)).toBe(true);
        expect(urgent.isHigherThan(high)).toBe(true);
        expect(low.isHigherThan(urgent)).toBe(false);
        expect(medium.isHigherThan(medium)).toBe(false);
      });
    });

    describe('isLowerThan', () => {
      it('should correctly compare priorities', () => {
        const low = TaskPriority.create('LOW');
        const medium = TaskPriority.create('MEDIUM');
        const high = TaskPriority.create('HIGH');

        expect(low.isLowerThan(medium)).toBe(true);
        expect(medium.isLowerThan(high)).toBe(true);
        expect(high.isLowerThan(low)).toBe(false);
        expect(medium.isLowerThan(medium)).toBe(false);
      });
    });

    describe('isEqualTo', () => {
      it('should correctly compare equal priorities', () => {
        const medium1 = TaskPriority.create('MEDIUM');
        const medium2 = TaskPriority.create('MEDIUM');
        const high = TaskPriority.create('HIGH');

        expect(medium1.isEqualTo(medium2)).toBe(true);
        expect(medium1.isEqualTo(high)).toBe(false);
      });
    });

    describe('isHigherOrEqualTo', () => {
      it('should correctly compare priorities', () => {
        const medium = TaskPriority.create('MEDIUM');
        const high = TaskPriority.create('HIGH');
        const low = TaskPriority.create('LOW');

        expect(high.isHigherOrEqualTo(medium)).toBe(true);
        expect(medium.isHigherOrEqualTo(medium)).toBe(true);
        expect(low.isHigherOrEqualTo(medium)).toBe(false);
      });
    });

    describe('isLowerOrEqualTo', () => {
      it('should correctly compare priorities', () => {
        const medium = TaskPriority.create('MEDIUM');
        const high = TaskPriority.create('HIGH');
        const low = TaskPriority.create('LOW');

        expect(low.isLowerOrEqualTo(medium)).toBe(true);
        expect(medium.isLowerOrEqualTo(medium)).toBe(true);
        expect(high.isLowerOrEqualTo(medium)).toBe(false);
      });
    });
  });

  describe('static methods', () => {
    it('should provide LOW priority', () => {
      const priority = TaskPriority.LOW();
      expect(priority.value).toBe('LOW');
    });

    it('should provide MEDIUM priority', () => {
      const priority = TaskPriority.MEDIUM();
      expect(priority.value).toBe('MEDIUM');
    });

    it('should provide HIGH priority', () => {
      const priority = TaskPriority.HIGH();
      expect(priority.value).toBe('HIGH');
    });

    it('should provide URGENT priority', () => {
      const priority = TaskPriority.URGENT();
      expect(priority.value).toBe('URGENT');
    });
  });

  describe('fromString', () => {
    it('should create priority from valid string', () => {
      expect(TaskPriority.fromString('LOW').value).toBe('LOW');
      expect(TaskPriority.fromString('MEDIUM').value).toBe('MEDIUM');
      expect(TaskPriority.fromString('HIGH').value).toBe('HIGH');
      expect(TaskPriority.fromString('URGENT').value).toBe('URGENT');
    });

    it('should handle case-insensitive strings', () => {
      expect(TaskPriority.fromString('low').value).toBe('LOW');
      expect(TaskPriority.fromString('Medium').value).toBe('MEDIUM');
      expect(TaskPriority.fromString('HIGH').value).toBe('HIGH');
      expect(TaskPriority.fromString('urgent').value).toBe('URGENT');
    });

    it('should fail for invalid string', () => {
      expect(() => TaskPriority.fromString('invalid')).toThrow(
        'Invalid task priority: invalid',
      );
    });
  });

  describe('equals', () => {
    it('should return true for same priority values', () => {
      const priority1 = TaskPriority.create('HIGH');
      const priority2 = TaskPriority.create('HIGH');

      expect(priority1.equals(priority2)).toBe(true);
    });

    it('should return false for different priority values', () => {
      const priority1 = TaskPriority.create('HIGH');
      const priority2 = TaskPriority.create('LOW');

      expect(priority1.equals(priority2)).toBe(false);
    });
  });

  describe('toString', () => {
    it('should return the string value of the priority', () => {
      const priority = TaskPriority.create('HIGH');
      expect(priority.toString()).toBe('HIGH');
    });
  });

  describe('getDisplayName', () => {
    it('should return formatted display names', () => {
      expect(TaskPriority.create('LOW').getDisplayName()).toBe('Low');
      expect(TaskPriority.create('MEDIUM').getDisplayName()).toBe('Medium');
      expect(TaskPriority.create('HIGH').getDisplayName()).toBe('High');
      expect(TaskPriority.create('URGENT').getDisplayName()).toBe('Urgent');
    });
  });

  describe('getColor', () => {
    it('should return appropriate colors for each priority', () => {
      expect(TaskPriority.create('LOW').getColor()).toBe('gray');
      expect(TaskPriority.create('MEDIUM').getColor()).toBe('blue');
      expect(TaskPriority.create('HIGH').getColor()).toBe('orange');
      expect(TaskPriority.create('URGENT').getColor()).toBe('red');
    });
  });
});
