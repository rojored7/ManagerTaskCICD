import { ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Test, TestingModule } from '@nestjs/testing';
import { JwtAuthGuard } from './jwt-auth.guard';
import { JwtService, JwtPayload } from '../../application/services/jwt.service';

describe('JwtAuthGuard', () => {
  let guard: JwtAuthGuard;
  let jwtService: JwtService;
  let reflector: Reflector;
  let mockExecutionContext: ExecutionContext;
  let mockRequest: any;

  beforeEach(async () => {
    mockRequest = {
      headers: {},
      user: undefined,
    };

    mockExecutionContext = {
      switchToHttp: jest.fn().mockReturnValue({
        getRequest: jest.fn().mockReturnValue(mockRequest),
      }),
      getHandler: jest.fn(),
      getClass: jest.fn(),
    } as unknown as ExecutionContext;

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        JwtAuthGuard,
        {
          provide: JwtService,
          useValue: {
            verifyAccessToken: jest.fn(),
          },
        },
        {
          provide: Reflector,
          useValue: {
            getAllAndOverride: jest.fn(),
          },
        },
      ],
    }).compile();

    guard = module.get<JwtAuthGuard>(JwtAuthGuard);
    jwtService = module.get<JwtService>(JwtService);
    reflector = module.get<Reflector>(Reflector);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('canActivate', () => {
    describe('Public Routes', () => {
      it('should allow access to public routes without token', async () => {
        // Arrange
        jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue(true);

        // Act
        const result = await guard.canActivate(mockExecutionContext);

        // Assert
        expect(result).toBe(true);
        expect(reflector.getAllAndOverride).toHaveBeenCalledWith('isPublic', [
          mockExecutionContext.getHandler(),
          mockExecutionContext.getClass(),
        ]);
        expect(jwtService.verifyAccessToken).not.toHaveBeenCalled();
      });

      it('should check both handler and class for public metadata', async () => {
        // Arrange
        const mockHandler = jest.fn();
        const mockClass = jest.fn();
        mockExecutionContext.getHandler = jest
          .fn()
          .mockReturnValue(mockHandler);
        mockExecutionContext.getClass = jest.fn().mockReturnValue(mockClass);
        jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue(true);

        // Act
        await guard.canActivate(mockExecutionContext);

        // Assert
        expect(reflector.getAllAndOverride).toHaveBeenCalledWith('isPublic', [
          mockHandler,
          mockClass,
        ]);
      });
    });

    describe('Protected Routes - No Authorization Header', () => {
      it('should throw UnauthorizedException when no authorization header', async () => {
        // Arrange
        jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue(false);
        mockRequest.headers = {};

        // Act & Assert
        await expect(guard.canActivate(mockExecutionContext)).rejects.toThrow(
          new UnauthorizedException('No authorization header provided'),
        );
      });

      it('should throw UnauthorizedException when authorization header is undefined', async () => {
        // Arrange
        jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue(false);
        mockRequest.headers.authorization = undefined;

        // Act & Assert
        await expect(guard.canActivate(mockExecutionContext)).rejects.toThrow(
          UnauthorizedException,
        );
      });
    });

    describe('Protected Routes - Invalid Authorization Format', () => {
      it('should throw UnauthorizedException when authorization header does not start with Bearer', async () => {
        // Arrange
        jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue(false);
        mockRequest.headers.authorization = 'Invalid token-123';

        // Act & Assert
        await expect(guard.canActivate(mockExecutionContext)).rejects.toThrow(
          new UnauthorizedException('Invalid authorization header format'),
        );
      });

      it('should throw UnauthorizedException for Basic auth format', async () => {
        // Arrange
        jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue(false);
        mockRequest.headers.authorization = 'Basic dXNlcjpwYXNz';

        // Act & Assert
        await expect(guard.canActivate(mockExecutionContext)).rejects.toThrow(
          new UnauthorizedException('Invalid authorization header format'),
        );
      });

      it('should throw UnauthorizedException when token is empty after Bearer', async () => {
        // Arrange
        jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue(false);
        mockRequest.headers.authorization = 'Bearer ';

        // Act & Assert
        await expect(guard.canActivate(mockExecutionContext)).rejects.toThrow(
          new UnauthorizedException('No token provided'),
        );
      });

      it('should throw UnauthorizedException when authorization is only "Bearer"', async () => {
        // Arrange
        jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue(false);
        mockRequest.headers.authorization = 'Bearer';

        // Act & Assert
        await expect(guard.canActivate(mockExecutionContext)).rejects.toThrow(
          UnauthorizedException,
        );
      });
    });

    describe('Protected Routes - Valid Token', () => {
      it('should allow access with valid token', async () => {
        // Arrange
        jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue(false);
        mockRequest.headers.authorization = 'Bearer valid-token-123';
        const mockPayload = { userId: 'user-123', email: 'test@example.com' };
        jest
          .spyOn(jwtService, 'verifyAccessToken')
          .mockResolvedValue(mockPayload as JwtPayload);

        // Act
        const result = await guard.canActivate(mockExecutionContext);

        // Assert
        expect(result).toBe(true);
        expect(jwtService.verifyAccessToken).toHaveBeenCalledWith(
          'valid-token-123',
        );
        expect(mockRequest.user).toEqual({
          id: 'user-123',
          userId: 'user-123',
          email: 'test@example.com',
        });
      });

      it('should attach user info to request object', async () => {
        // Arrange
        jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue(false);
        mockRequest.headers.authorization = 'Bearer token-abc';
        const mockPayload = { userId: 'user-abc-456' };
        jest
          .spyOn(jwtService, 'verifyAccessToken')
          .mockResolvedValue(mockPayload as JwtPayload);

        // Act
        await guard.canActivate(mockExecutionContext);

        // Assert
        expect(mockRequest.user).toBeDefined();
        expect(mockRequest.user.id).toBe('user-abc-456');
        expect(mockRequest.user.userId).toBe('user-abc-456');
      });

      it('should extract token correctly from authorization header', async () => {
        // Arrange
        jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue(false);
        const token = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.test';
        mockRequest.headers.authorization = `Bearer ${token}`;
        jest
          .spyOn(jwtService, 'verifyAccessToken')
          .mockResolvedValue({ userId: 'test' } as JwtPayload);

        // Act
        await guard.canActivate(mockExecutionContext);

        // Assert
        expect(jwtService.verifyAccessToken).toHaveBeenCalledWith(token);
      });

      it('should provide both id and userId for compatibility', async () => {
        // Arrange
        jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue(false);
        mockRequest.headers.authorization = 'Bearer token';
        const mockPayload = { userId: 'test-user-999' };
        jest
          .spyOn(jwtService, 'verifyAccessToken')
          .mockResolvedValue(mockPayload as JwtPayload);

        // Act
        await guard.canActivate(mockExecutionContext);

        // Assert
        expect(mockRequest.user.id).toBe(mockRequest.user.userId);
      });
    });

    describe('Protected Routes - Invalid Token', () => {
      it('should throw UnauthorizedException when token verification fails', async () => {
        // Arrange
        jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue(false);
        mockRequest.headers.authorization = 'Bearer invalid-token';
        jest
          .spyOn(jwtService, 'verifyAccessToken')
          .mockRejectedValue(new Error('Token expired'));

        // Act & Assert
        await expect(guard.canActivate(mockExecutionContext)).rejects.toThrow(
          new UnauthorizedException('Invalid or expired token'),
        );
      });

      it('should throw UnauthorizedException for malformed token', async () => {
        // Arrange
        jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue(false);
        mockRequest.headers.authorization = 'Bearer malformed.token';
        jest
          .spyOn(jwtService, 'verifyAccessToken')
          .mockRejectedValue(new Error('Invalid token'));

        // Act & Assert
        await expect(guard.canActivate(mockExecutionContext)).rejects.toThrow(
          UnauthorizedException,
        );
      });

      it('should throw UnauthorizedException for expired token', async () => {
        // Arrange
        jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue(false);
        mockRequest.headers.authorization = 'Bearer expired-token';
        jest
          .spyOn(jwtService, 'verifyAccessToken')
          .mockRejectedValue(new Error('jwt expired'));

        // Act & Assert
        await expect(guard.canActivate(mockExecutionContext)).rejects.toThrow(
          new UnauthorizedException('Invalid or expired token'),
        );
      });

      it('should not attach user to request when token is invalid', async () => {
        // Arrange
        jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue(false);
        mockRequest.headers.authorization = 'Bearer bad-token';
        jest
          .spyOn(jwtService, 'verifyAccessToken')
          .mockRejectedValue(new Error('Invalid'));

        // Act & Assert
        await expect(guard.canActivate(mockExecutionContext)).rejects.toThrow(
          UnauthorizedException,
        );
        expect(mockRequest.user).toBeUndefined();
      });
    });

    describe('Edge Cases', () => {
      it('should handle authorization header with extra spaces', async () => {
        // Arrange
        jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue(false);
        mockRequest.headers.authorization = 'Bearer  token-with-spaces';
        jest
          .spyOn(jwtService, 'verifyAccessToken')
          .mockResolvedValue({ userId: 'user' } as JwtPayload);

        // Act
        await guard.canActivate(mockExecutionContext);

        // Assert
        expect(jwtService.verifyAccessToken).toHaveBeenCalledWith(
          ' token-with-spaces',
        );
      });

      it('should handle case-sensitive Bearer keyword', async () => {
        // Arrange
        jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue(false);
        mockRequest.headers.authorization = 'bearer lowercase-token';

        // Act & Assert
        await expect(guard.canActivate(mockExecutionContext)).rejects.toThrow(
          new UnauthorizedException('Invalid authorization header format'),
        );
      });

      it('should call switchToHttp to get request', async () => {
        // Arrange
        jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue(false);
        mockRequest.headers.authorization = 'Bearer valid-token';
        jest
          .spyOn(jwtService, 'verifyAccessToken')
          .mockResolvedValue({ userId: 'test' } as JwtPayload);

        // Act
        await guard.canActivate(mockExecutionContext);

        // Assert
        expect(mockExecutionContext.switchToHttp).toHaveBeenCalled();
      });
    });
  });
});
