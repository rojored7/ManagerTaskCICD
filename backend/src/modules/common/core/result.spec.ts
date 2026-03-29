import { Result } from './result';

describe('Result', () => {
  describe('ok', () => {
    it('should create a successful result without value', () => {
      // Arrange & Act
      const result = Result.ok();

      // Assert
      expect(result.isSuccess).toBe(true);
      expect(result.isFailure).toBe(false);
      expect(result.error).toBeUndefined();
    });

    it('should create a successful result with value', () => {
      // Arrange
      const value = { data: 'test' };

      // Act
      const result = Result.ok(value);

      // Assert
      expect(result.isSuccess).toBe(true);
      expect(result.isFailure).toBe(false);
      expect(result.error).toBeUndefined();
      expect(result.getValue()).toBe(value);
    });

    it('should create successful result with primitive value', () => {
      // Arrange & Act
      const result = Result.ok('success message');

      // Assert
      expect(result.isSuccess).toBe(true);
      expect(result.getValue()).toBe('success message');
    });

    it('should create successful result with null value', () => {
      // Arrange & Act
      const result = Result.ok(null);

      // Assert
      expect(result.isSuccess).toBe(true);
      expect(result.getValue()).toBeNull();
    });
  });

  describe('fail', () => {
    it('should create a failed result with error message', () => {
      // Arrange
      const errorMessage = 'Something went wrong';

      // Act
      const result = Result.fail(errorMessage);

      // Assert
      expect(result.isSuccess).toBe(false);
      expect(result.isFailure).toBe(true);
      expect(result.error).toBe(errorMessage);
    });

    it('should create failed result with detailed error', () => {
      // Arrange & Act
      const result = Result.fail('Validation failed: title is required');

      // Assert
      expect(result.isFailure).toBe(true);
      expect(result.error).toBe('Validation failed: title is required');
    });
  });

  describe('getValue', () => {
    it('should return value when result is successful', () => {
      // Arrange
      const value = { id: '123', name: 'Test' };
      const result = Result.ok(value);

      // Act
      const retrievedValue = result.getValue();

      // Assert
      expect(retrievedValue).toBe(value);
      expect(retrievedValue).toEqual({ id: '123', name: 'Test' });
    });

    it('should throw error when trying to get value from failed result', () => {
      // Arrange
      const result = Result.fail('Error occurred');

      // Act & Assert
      expect(() => result.getValue()).toThrow(
        `Can't get the value of an error result. Use 'error' instead.`,
      );
    });
  });

  describe('combine', () => {
    it('should return ok when all results are successful', () => {
      // Arrange
      const results = [
        Result.ok('first'),
        Result.ok('second'),
        Result.ok('third'),
      ];

      // Act
      const combined = Result.combine(results);

      // Assert
      expect(combined.isSuccess).toBe(true);
      expect(combined.isFailure).toBe(false);
    });

    it('should return first failed result when any result fails', () => {
      // Arrange
      const results = [
        Result.ok('success'),
        Result.fail('First error'),
        Result.fail('Second error'),
      ];

      // Act
      const combined = Result.combine(results);

      // Assert
      expect(combined.isSuccess).toBe(false);
      expect(combined.isFailure).toBe(true);
      expect(combined.error).toBe('First error');
    });

    it('should return ok for empty array', () => {
      // Arrange
      const results: Result<any>[] = [];

      // Act
      const combined = Result.combine(results);

      // Assert
      expect(combined.isSuccess).toBe(true);
    });

    it('should return first failure when first result fails', () => {
      // Arrange
      const results = [Result.fail('Immediate failure'), Result.ok('success')];

      // Act
      const combined = Result.combine(results);

      // Assert
      expect(combined.isFailure).toBe(true);
      expect(combined.error).toBe('Immediate failure');
    });

    it('should return last failure when last result fails', () => {
      // Arrange
      const results = [
        Result.ok('first'),
        Result.ok('second'),
        Result.fail('Last failure'),
      ];

      // Act
      const combined = Result.combine(results);

      // Assert
      expect(combined.isFailure).toBe(true);
      expect(combined.error).toBe('Last failure');
    });
  });

  describe('immutability', () => {
    it('should be immutable after creation', () => {
      // Arrange
      const result = Result.ok({ value: 'test' });

      // Act & Assert
      expect(() => {
        (result as any).isSuccess = false;
      }).toThrow();
    });

    it('should prevent modification of error property', () => {
      // Arrange
      const result = Result.fail('Original error');

      // Act & Assert
      expect(() => {
        (result as any).error = 'Modified error';
      }).toThrow();
    });
  });

  describe('type safety', () => {
    it('should work with different types', () => {
      // Arrange & Act
      const stringResult = Result.ok<string>('text');
      const numberResult = Result.ok<number>(42);
      const objectResult = Result.ok<{ id: string }>({ id: 'abc' });

      // Assert
      expect(stringResult.getValue()).toBe('text');
      expect(numberResult.getValue()).toBe(42);
      expect(objectResult.getValue()).toEqual({ id: 'abc' });
    });

    it('should maintain type information for failures', () => {
      // Arrange & Act
      const stringResult = Result.fail<string>('String error');
      const numberResult = Result.fail<number>('Number error');

      // Assert
      expect(stringResult.error).toBe('String error');
      expect(numberResult.error).toBe('Number error');
    });
  });

  describe('constructor invariants', () => {
    it('should throw error when creating successful result with error message', () => {
      // Arrange & Act & Assert
      // This tests the defensive check: success=true AND error provided
      // We use type casting to bypass the private constructor for testing
      expect(() => {
        // @ts-expect-error Testing private constructor invariants
        new (Result as any)(true, 'error message', 'value');
      }).toThrow(
        'InvalidOperation: A result cannot be successful and contain an error',
      );
    });

    it('should throw error when creating failed result without error message', () => {
      // Arrange & Act & Assert
      // This tests the defensive check: success=false AND no error
      // We use type casting to bypass the private constructor for testing
      expect(() => {
        // @ts-expect-error Testing private constructor invariants
        new (Result as any)(false, undefined);
      }).toThrow('InvalidOperation: A failing result must contain an error');
    });

    it('should throw error when creating failed result with null error', () => {
      // Arrange & Act & Assert
      expect(() => {
        // @ts-expect-error Testing private constructor invariants
        new (Result as any)(false, null);
      }).toThrow('InvalidOperation: A failing result must contain an error');
    });

    it('should throw error when creating failed result with empty string error', () => {
      // Arrange & Act & Assert
      expect(() => {
        // @ts-expect-error Testing private constructor invariants
        new (Result as any)(false, '');
      }).toThrow('InvalidOperation: A failing result must contain an error');
    });
  });
});
