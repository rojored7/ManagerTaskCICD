import { ExecutionContext, createParamDecorator } from '@nestjs/common';
import { CurrentUser, AuthenticatedUser } from './current-user.decorator';

// Mock createParamDecorator to capture and test the factory function
jest.mock('@nestjs/common', () => ({
  ...jest.requireActual('@nestjs/common'),
  createParamDecorator: jest.fn((factory) => {
    return factory;
  }),
}));

describe('CurrentUser Decorator', () => {
  let mockExecutionContext: ExecutionContext;
  let mockRequest: { user: AuthenticatedUser };

  beforeEach(() => {
    mockRequest = {
      user: {
        id: 'test-user-id-123',
        userId: 'test-user-id-123',
      },
    };

    mockExecutionContext = {
      switchToHttp: jest.fn().mockReturnValue({
        getRequest: jest.fn().mockReturnValue(mockRequest),
      }),
      getHandler: jest.fn(),
      getClass: jest.fn(),
      getArgs: jest.fn(),
      getArgByIndex: jest.fn(),
      switchToRpc: jest.fn(),
      switchToWs: jest.fn(),
      getType: jest.fn(),
    } as any;
  });

  describe('CurrentUser', () => {
    it('should extract user from request', () => {
      // Act
      const result = CurrentUser(null, mockExecutionContext);

      // Assert
      expect(result).toEqual({
        id: 'test-user-id-123',
        userId: 'test-user-id-123',
      });
    });

    it('should return user object with both id and userId properties', () => {
      // Act
      const result = CurrentUser(null, mockExecutionContext);

      // Assert
      expect(result).toHaveProperty('id');
      expect(result).toHaveProperty('userId');
      expect(result.id).toBe(result.userId);
    });

    it('should work with different user IDs', () => {
      // Arrange
      mockRequest.user = {
        id: 'different-user-id',
        userId: 'different-user-id',
      };

      // Act
      const result = CurrentUser(null, mockExecutionContext);

      // Assert
      expect(result.id).toBe('different-user-id');
      expect(result.userId).toBe('different-user-id');
    });

    it('should handle HTTP context correctly', () => {
      // Act
      CurrentUser(null, mockExecutionContext);

      // Assert
      expect(mockExecutionContext.switchToHttp).toHaveBeenCalled();
    });

    it('should return undefined when user is not set', () => {
      // Arrange
      mockRequest.user = undefined as any;

      // Act
      const result = CurrentUser(null, mockExecutionContext);

      // Assert
      expect(result).toBeUndefined();
    });

    it('should pass data parameter through (not used in implementation)', () => {
      // Arrange
      const testData = { someKey: 'someValue' };

      // Act - data parameter is ignored but should not cause errors
      const result = CurrentUser(testData, mockExecutionContext);

      // Assert
      expect(result).toEqual(mockRequest.user);
    });

    it('should call createParamDecorator', () => {
      // Assert
      expect(createParamDecorator).toHaveBeenCalled();
    });

    it('should extract request using getRequest', () => {
      // Arrange
      const mockGetRequest = jest.fn().mockReturnValue(mockRequest);
      mockExecutionContext.switchToHttp = jest.fn().mockReturnValue({
        getRequest: mockGetRequest,
      });

      // Act
      CurrentUser(null, mockExecutionContext);

      // Assert
      expect(mockGetRequest).toHaveBeenCalled();
    });
  });
});
