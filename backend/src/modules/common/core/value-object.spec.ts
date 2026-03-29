import { ValueObject } from './value-object';

// Concrete implementation for testing
class TestValueObject extends ValueObject<string> {
  private constructor(value: string) {
    super(value);
  }

  static create(value: string): TestValueObject {
    return new TestValueObject(value);
  }
}

class NumberValueObject extends ValueObject<number> {
  private constructor(value: number) {
    super(value);
  }

  static create(value: number): NumberValueObject {
    return new NumberValueObject(value);
  }
}

class ObjectValueObject extends ValueObject<{ id: string; name: string }> {
  private constructor(value: { id: string; name: string }) {
    super(value);
  }

  static create(value: { id: string; name: string }): ObjectValueObject {
    return new ObjectValueObject(value);
  }
}

describe('ValueObject', () => {
  describe('value getter', () => {
    it('should return the internal value', () => {
      // Arrange
      const vo = TestValueObject.create('test-value');

      // Act
      const value = vo.value;

      // Assert
      expect(value).toBe('test-value');
    });

    it('should return number value', () => {
      // Arrange
      const vo = NumberValueObject.create(42);

      // Act
      const value = vo.value;

      // Assert
      expect(value).toBe(42);
    });
  });

  describe('equals', () => {
    it('should return true when values are equal', () => {
      // Arrange
      const vo1 = TestValueObject.create('same');
      const vo2 = TestValueObject.create('same');

      // Act
      const result = vo1.equals(vo2);

      // Assert
      expect(result).toBe(true);
    });

    it('should return false when values are different', () => {
      // Arrange
      const vo1 = TestValueObject.create('first');
      const vo2 = TestValueObject.create('second');

      // Act
      const result = vo1.equals(vo2);

      // Assert
      expect(result).toBe(false);
    });

    it('should return false when comparing with null', () => {
      // Arrange
      const vo = TestValueObject.create('value');

      // Act
      const result = vo.equals(null as any);

      // Assert
      expect(result).toBe(false);
    });

    it('should return false when comparing with undefined', () => {
      // Arrange
      const vo = TestValueObject.create('value');

      // Act
      const result = vo.equals(undefined);

      // Assert
      expect(result).toBe(false);
    });

    it('should return false when comparing with object that has undefined value', () => {
      // Arrange
      const vo = TestValueObject.create('value');
      const invalidVo = { _value: undefined } as any;

      // Act
      const result = vo.equals(invalidVo);

      // Assert
      expect(result).toBe(false);
    });

    it('should compare complex objects correctly', () => {
      // Arrange
      const obj1 = ObjectValueObject.create({ id: '123', name: 'Test' });
      const obj2 = ObjectValueObject.create({ id: '123', name: 'Test' });

      // Act
      const result = obj1.equals(obj2);

      // Assert
      expect(result).toBe(true);
    });

    it('should return false for different complex objects', () => {
      // Arrange
      const obj1 = ObjectValueObject.create({ id: '123', name: 'Test' });
      const obj2 = ObjectValueObject.create({ id: '456', name: 'Other' });

      // Act
      const result = obj1.equals(obj2);

      // Assert
      expect(result).toBe(false);
    });
  });

  describe('toString', () => {
    it('should return string value directly', () => {
      // Arrange
      const vo = TestValueObject.create('test-string');

      // Act
      const result = vo.toString();

      // Assert
      expect(result).toBe('test-string');
    });

    it('should return JSON string for non-string values', () => {
      // Arrange
      const vo = NumberValueObject.create(42);

      // Act
      const result = vo.toString();

      // Assert
      expect(result).toBe('42');
    });

    it('should return JSON string for object values', () => {
      // Arrange
      const vo = ObjectValueObject.create({ id: '123', name: 'Test' });

      // Act
      const result = vo.toString();

      // Assert
      expect(result).toBe('{"id":"123","name":"Test"}');
    });
  });

  describe('immutability', () => {
    it('should be immutable after creation', () => {
      // Arrange
      const vo = TestValueObject.create('original');

      // Act & Assert
      expect(() => {
        (vo as any)._value = 'modified';
      }).toThrow();
    });

    it('should prevent adding new properties', () => {
      // Arrange
      const vo = TestValueObject.create('value');

      // Act & Assert
      expect(() => {
        (vo as any).newProperty = 'new';
      }).toThrow();
    });
  });

  describe('type safety', () => {
    it('should work with different primitive types', () => {
      // Arrange & Act
      const stringVo = TestValueObject.create('text');
      const numberVo = NumberValueObject.create(100);

      // Assert
      expect(stringVo.value).toBe('text');
      expect(numberVo.value).toBe(100);
    });

    it('should work with complex object types', () => {
      // Arrange
      const complexObj = { id: 'abc', name: 'Complex' };

      // Act
      const vo = ObjectValueObject.create(complexObj);

      // Assert
      expect(vo.value).toEqual(complexObj);
      expect(vo.value.id).toBe('abc');
      expect(vo.value.name).toBe('Complex');
    });
  });
});
