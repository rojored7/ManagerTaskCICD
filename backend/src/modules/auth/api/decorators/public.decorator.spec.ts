import { SetMetadata } from '@nestjs/common';
import { Public, IS_PUBLIC_KEY } from './public.decorator';

// Mock SetMetadata
jest.mock('@nestjs/common', () => ({
  ...jest.requireActual('@nestjs/common'),
  SetMetadata: jest.fn((key, value) => {
    return { key, value };
  }),
}));

describe('Public Decorator', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('IS_PUBLIC_KEY', () => {
    it('should have correct value', () => {
      // Assert
      expect(IS_PUBLIC_KEY).toBe('isPublic');
    });
  });

  describe('Public', () => {
    it('should call SetMetadata with IS_PUBLIC_KEY and true', () => {
      // Act
      const result = Public();

      // Assert
      expect(SetMetadata).toHaveBeenCalledWith('isPublic', true);
      expect(result).toEqual({ key: 'isPublic', value: true });
    });

    it('should return decorator function', () => {
      // Act
      const decorator = Public();

      // Assert
      expect(decorator).toBeDefined();
      expect(typeof decorator).toBe('object');
    });

    it('should use consistent metadata key', () => {
      // Act
      Public();

      // Assert
      const call = (SetMetadata as jest.Mock).mock.calls[0];
      expect(call[0]).toBe(IS_PUBLIC_KEY);
    });

    it('should always set metadata value to true', () => {
      // Act
      Public();

      // Assert
      const call = (SetMetadata as jest.Mock).mock.calls[0];
      expect(call[1]).toBe(true);
    });

    it('should be callable multiple times', () => {
      // Act
      Public();
      Public();
      Public();

      // Assert
      expect(SetMetadata).toHaveBeenCalledTimes(3);
    });
  });
});
