import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { UnauthorizedException, BadRequestException } from '@nestjs/common';
import { AuthService, LoginDto, AuthResponse } from './auth.service';
import { JwtService } from './jwt.service';
import { User } from '@/modules/user/domain/entities/user.entity';
import { Password } from '@/modules/user/domain/value-objects/password.vo';

describe('AuthService', () => {
  let authService: AuthService;

  const mockUser = {
    id: 'test-user-id',
    email: 'test@example.com',
    firstName: 'John',
    lastName: 'Doe',
    password: '$2b$10$hashedPassword',
    isEmailVerified: true,
    failedLoginAttempts: 0,
    lockedUntil: null,
    lastLogin: null,
    isAccountLocked: jest.fn().mockReturnValue(false),
    incrementLoginAttempts: jest.fn(),
    resetLoginAttempts: jest.fn(),
    updateLastLogin: jest.fn()
  };

  const mockUserRepository = {
    findOne: jest.fn(),
    save: jest.fn(),
    create: jest.fn(),
    update: jest.fn()
  };

  const mockJwtService = {
    generateAccessToken: jest.fn(),
    generateRefreshToken: jest.fn(),
    generateTokenPair: jest.fn(),
    refreshTokens: jest.fn(),
    revokeAllRefreshTokens: jest.fn(),
    validateAccessToken: jest.fn(),
    validateRefreshToken: jest.fn()
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: getRepositoryToken(User),
          useValue: mockUserRepository
        },
        {
          provide: JwtService,
          useValue: mockJwtService
        }
      ]
    }).compile();

    authService = module.get<AuthService>(AuthService);

    // Reset all mocks
    jest.clearAllMocks();
  });

  describe('login', () => {
    const validLoginDto: LoginDto = {
      email: 'test@example.com',
      password: 'ValidPassword123!',
      rememberMe: false
    };

    it('should return access and refresh tokens for valid credentials', async () => {
      // Arrange
      const expectedTokens = {
        accessToken: 'test-access-token',
        refreshToken: 'test-refresh-token'
      };

      mockUserRepository.findOne.mockResolvedValue(mockUser);

      // Mock Password comparison
      jest.spyOn(Password.prototype, 'compare').mockResolvedValue(true);

      mockJwtService.generateAccessToken.mockReturnValue(expectedTokens.accessToken);
      mockJwtService.generateRefreshToken.mockReturnValue(expectedTokens.refreshToken);
      mockUserRepository.save.mockResolvedValue(mockUser);

      // Act
      const result = await authService.login(validLoginDto);

      // Assert
      expect(result).toEqual<AuthResponse>({
        accessToken: expectedTokens.accessToken,
        refreshToken: expectedTokens.refreshToken,
        user: {
          id: mockUser.id,
          email: mockUser.email,
          firstName: mockUser.firstName,
          lastName: mockUser.lastName
        }
      });

      expect(mockUserRepository.findOne).toHaveBeenCalledWith({
        where: { email: validLoginDto.email }
      });
      expect(mockUser.resetLoginAttempts).toHaveBeenCalled();
      expect(mockUser.updateLastLogin).toHaveBeenCalled();
      expect(mockUserRepository.save).toHaveBeenCalledWith(mockUser);
    });

    it('should throw UnauthorizedException for non-existent user', async () => {
      // Arrange
      mockUserRepository.findOne.mockResolvedValue(null);

      // Act & Assert
      await expect(authService.login(validLoginDto))
        .rejects.toThrow(UnauthorizedException);
      await expect(authService.login(validLoginDto))
        .rejects.toThrow('Invalid credentials');

      expect(mockUserRepository.save).not.toHaveBeenCalled();
      expect(mockJwtService.generateAccessToken).not.toHaveBeenCalled();
    });

    it('should throw UnauthorizedException for invalid password', async () => {
      // Arrange
      mockUserRepository.findOne.mockResolvedValue(mockUser);
      jest.spyOn(Password.prototype, 'compare').mockResolvedValue(false);
      mockUserRepository.save.mockResolvedValue(mockUser);

      // Act & Assert
      await expect(authService.login(validLoginDto))
        .rejects.toThrow(UnauthorizedException);
      await expect(authService.login(validLoginDto))
        .rejects.toThrow('Invalid credentials');

      expect(mockUser.incrementLoginAttempts).toHaveBeenCalled();
      expect(mockUserRepository.save).toHaveBeenCalledWith(mockUser);
      expect(mockJwtService.generateAccessToken).not.toHaveBeenCalled();
    });

    it('should throw UnauthorizedException for locked account', async () => {
      // Arrange
      const lockedUser = {
        ...mockUser,
        isAccountLocked: jest.fn().mockReturnValue(true)
      };
      mockUserRepository.findOne.mockResolvedValue(lockedUser);

      // Act & Assert
      await expect(authService.login(validLoginDto))
        .rejects.toThrow(UnauthorizedException);
      await expect(authService.login(validLoginDto))
        .rejects.toThrow('Account is locked due to too many failed attempts');

      expect(lockedUser.isAccountLocked).toHaveBeenCalled();
      expect(mockJwtService.generateAccessToken).not.toHaveBeenCalled();
    });

    it('should throw BadRequestException for unverified email', async () => {
      // Arrange
      const unverifiedUser = {
        ...mockUser,
        isEmailVerified: false
      };
      mockUserRepository.findOne.mockResolvedValue(unverifiedUser);
      jest.spyOn(Password.prototype, 'compare').mockResolvedValue(true);

      // Act & Assert
      await expect(authService.login(validLoginDto))
        .rejects.toThrow(BadRequestException);
      await expect(authService.login(validLoginDto))
        .rejects.toThrow('Email not verified. Please check your inbox.');

      expect(mockJwtService.generateAccessToken).not.toHaveBeenCalled();
    });

    it('should handle remember me option correctly', async () => {
      // Arrange
      const rememberMeDto: LoginDto = {
        ...validLoginDto,
        rememberMe: true
      };

      mockUserRepository.findOne.mockResolvedValue(mockUser);
      jest.spyOn(Password.prototype, 'compare').mockResolvedValue(true);
      mockJwtService.generateAccessToken.mockReturnValue('access-token');
      mockJwtService.generateRefreshToken.mockReturnValue('refresh-token');
      mockUserRepository.save.mockResolvedValue(mockUser);

      // Act
      const result = await authService.login(rememberMeDto);

      // Assert
      expect(result.refreshToken).toBeDefined();
      expect(mockJwtService.generateRefreshToken).toHaveBeenCalledWith(
        mockUser.id,
        mockUser.email
      );
    });
  });

  describe('logout', () => {
    it('should revoke all refresh tokens for the user', async () => {
      // Arrange
      const userId = 'test-user-id';
      mockJwtService.revokeAllRefreshTokens.mockResolvedValue(undefined);

      // Act
      await authService.logout(userId);

      // Assert
      expect(mockJwtService.revokeAllRefreshTokens).toHaveBeenCalledWith(userId);
    });

    it('should handle errors when revoking tokens', async () => {
      // Arrange
      const userId = 'test-user-id';
      const error = new Error('Redis error');
      mockJwtService.revokeAllRefreshTokens.mockRejectedValue(error);

      // Act & Assert
      await expect(authService.logout(userId)).rejects.toThrow(error);
    });
  });

  describe('refreshTokens', () => {
    it('should return new token pair for valid refresh token', async () => {
      // Arrange
      const refreshToken = 'valid-refresh-token';
      const newTokenPair = {
        accessToken: 'new-access-token',
        refreshToken: 'new-refresh-token'
      };
      mockJwtService.refreshTokens.mockResolvedValue(newTokenPair);

      // Act
      const result = await authService.refreshTokens(refreshToken);

      // Assert
      expect(result).toEqual(newTokenPair);
      expect(mockJwtService.refreshTokens).toHaveBeenCalledWith(refreshToken);
    });

    it('should throw error for invalid refresh token', async () => {
      // Arrange
      const refreshToken = 'invalid-refresh-token';
      mockJwtService.refreshTokens.mockRejectedValue(
        new UnauthorizedException('Invalid refresh token')
      );

      // Act & Assert
      await expect(authService.refreshTokens(refreshToken))
        .rejects.toThrow(UnauthorizedException);
    });
  });

  describe('getCurrentUser', () => {
    it('should return user for valid userId', async () => {
      // Arrange
      const userId = 'test-user-id';
      mockUserRepository.findOne.mockResolvedValue(mockUser);

      // Act
      const result = await authService.getCurrentUser(userId);

      // Assert
      expect(result).toEqual(mockUser);
      expect(mockUserRepository.findOne).toHaveBeenCalledWith({
        where: { id: userId }
      });
    });

    it('should throw UnauthorizedException for non-existent user', async () => {
      // Arrange
      const userId = 'non-existent-user-id';
      mockUserRepository.findOne.mockResolvedValue(null);

      // Act & Assert
      await expect(authService.getCurrentUser(userId))
        .rejects.toThrow(UnauthorizedException);
      await expect(authService.getCurrentUser(userId))
        .rejects.toThrow('User not found');
    });
  });

  describe('Edge Cases', () => {
    it('should handle email normalization correctly', async () => {
      // Arrange
      const loginDtoWithSpaces: LoginDto = {
        email: '  Test@Example.com  ',
        password: 'ValidPassword123!',
        rememberMe: false
      };

      mockUserRepository.findOne.mockResolvedValue(mockUser);
      jest.spyOn(Password.prototype, 'compare').mockResolvedValue(true);
      mockJwtService.generateAccessToken.mockReturnValue('access-token');
      mockJwtService.generateRefreshToken.mockReturnValue('refresh-token');
      mockUserRepository.save.mockResolvedValue(mockUser);

      // Act
      const result = await authService.login(loginDtoWithSpaces);

      // Assert
      expect(result).toBeDefined();
      expect(mockUserRepository.findOne).toHaveBeenCalled();
      // Email should be normalized (trimmed and lowercased) by Email value object
    });

    it('should handle database errors gracefully', async () => {
      // Arrange
      const loginDto: LoginDto = {
        email: 'test@example.com',
        password: 'ValidPassword123!',
        rememberMe: false
      };
      const dbError = new Error('Database connection lost');
      mockUserRepository.findOne.mockRejectedValue(dbError);

      // Act & Assert
      await expect(authService.login(loginDto)).rejects.toThrow(dbError);
    });

    it('should increment failed login attempts correctly', async () => {
      // Arrange
      const userWithAttempts = {
        ...mockUser,
        failedLoginAttempts: 2,
        incrementLoginAttempts: jest.fn().mockImplementation(function(this: any) {
          this.failedLoginAttempts++;
        })
      };

      mockUserRepository.findOne.mockResolvedValue(userWithAttempts);
      jest.spyOn(Password.prototype, 'compare').mockResolvedValue(false);
      mockUserRepository.save.mockResolvedValue(userWithAttempts);

      // Act
      const validLoginDto: LoginDto = {
        email: 'test@example.com',
        password: 'ValidPassword8!',
        rememberMe: false
      };

      try {
        await authService.login(validLoginDto);
      } catch (e) {
        // Expected to throw
      }

      // Assert
      expect(userWithAttempts.incrementLoginAttempts).toHaveBeenCalled();
      expect(mockUserRepository.save).toHaveBeenCalledWith(userWithAttempts);
    });
  });

  describe('Performance Tests', () => {
    it('should complete login within reasonable time', async () => {
      // Arrange
      const validLoginDto: LoginDto = {
        email: 'test@example.com',
        password: 'ValidPassword8!',
        rememberMe: false
      };

      mockUserRepository.findOne.mockResolvedValue(mockUser);
      jest.spyOn(Password.prototype, 'compare').mockResolvedValue(true);
      mockJwtService.generateAccessToken.mockReturnValue('access-token');
      mockJwtService.generateRefreshToken.mockReturnValue('refresh-token');
      mockUserRepository.save.mockResolvedValue(mockUser);

      // Act
      const startTime = Date.now();
      await authService.login(validLoginDto);
      const endTime = Date.now();

      // Assert
      const executionTime = endTime - startTime;
      expect(executionTime).toBeLessThan(1000); // Should complete within 1 second
    });
  });
});