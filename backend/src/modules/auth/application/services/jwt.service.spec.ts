import { Test, TestingModule } from '@nestjs/testing';
import { JwtService as NestJwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { UnauthorizedException } from '@nestjs/common';
import { JwtService, JwtPayload, TokenPair } from './jwt.service';
import { RedisService } from '@/modules/common/infrastructure/redis/redis.service';
import { AppConfig } from '@/core/config/app.config';

describe('JwtService', () => {
  let jwtService: JwtService;

  const mockNestJwtService = {
    sign: jest.fn(),
    verify: jest.fn(),
    decode: jest.fn()
  };

  const mockRedisService = {
    get: jest.fn(),
    set: jest.fn(),
    del: jest.fn(),
    expire: jest.fn(),
    ttl: jest.fn()
  };

  const mockConfigService = {
    get: jest.fn()
  };

  const mockAppConfig = {
    jwtConfig: {
      accessSecret: 'test-access-secret',
      refreshSecret: 'test-refresh-secret',
      accessExpiresIn: '15m',
      refreshExpiresIn: '7d'
    }
  };

  const testUserId = 'test-user-id';
  const testEmail = 'test@example.com';

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        JwtService,
        {
          provide: NestJwtService,
          useValue: mockNestJwtService
        },
        {
          provide: ConfigService,
          useValue: mockConfigService
        },
        {
          provide: RedisService,
          useValue: mockRedisService
        },
        {
          provide: AppConfig,
          useValue: mockAppConfig
        }
      ]
    }).compile();

    jwtService = module.get<JwtService>(JwtService);

    jest.clearAllMocks();
  });

  describe('generateAccessToken', () => {
    it('should generate an access token with correct payload', () => {
      // Arrange
      const expectedToken = 'test-access-token';
      const expectedPayload: JwtPayload = {
        sub: testUserId,
        email: testEmail,
        type: 'access'
      };

      mockNestJwtService.sign.mockReturnValue(expectedToken);

      // Act
      const result = jwtService.generateAccessToken(testUserId, testEmail);

      // Assert
      expect(result).toBe(expectedToken);
      expect(mockNestJwtService.sign).toHaveBeenCalledWith(
        expectedPayload,
        {
          secret: mockAppConfig.jwtConfig.accessSecret,
          expiresIn: mockAppConfig.jwtConfig.accessExpiresIn
        }
      );
    });

    it('should handle empty user ID correctly', () => {
      // Arrange
      const expectedToken = 'test-access-token';
      mockNestJwtService.sign.mockReturnValue(expectedToken);

      // Act
      const result = jwtService.generateAccessToken('', testEmail);

      // Assert
      expect(result).toBe(expectedToken);
      expect(mockNestJwtService.sign).toHaveBeenCalledWith(
        expect.objectContaining({
          sub: '',
          email: testEmail,
          type: 'access'
        }),
        expect.any(Object)
      );
    });
  });

  describe('generateRefreshToken', () => {
    it('should generate a refresh token and store it in Redis', async () => {
      // Arrange
      const expectedToken = 'test-refresh-token';
      const expectedPayload: JwtPayload = {
        sub: testUserId,
        email: testEmail,
        type: 'refresh'
      };

      mockNestJwtService.sign.mockReturnValue(expectedToken);
      mockRedisService.get.mockResolvedValue(null);
      mockRedisService.set.mockResolvedValue('OK');

      // Act
      const result = jwtService.generateRefreshToken(testUserId, testEmail);

      // Assert
      expect(result).toBe(expectedToken);
      expect(mockNestJwtService.sign).toHaveBeenCalledWith(
        expectedPayload,
        {
          secret: mockAppConfig.jwtConfig.refreshSecret,
          expiresIn: mockAppConfig.jwtConfig.refreshExpiresIn
        }
      );

      // Wait for async Redis operation
      await new Promise(resolve => setTimeout(resolve, 10));
      expect(mockRedisService.get).toHaveBeenCalledWith(`refresh_tokens:${testUserId}`);
    });

    it('should limit refresh tokens to 5 per user', async () => {
      // Arrange
      const existingTokens = [
        'token1', 'token2', 'token3', 'token4', 'token5'
      ];
      const newToken = 'new-refresh-token';

      mockNestJwtService.sign.mockReturnValue(newToken);
      mockRedisService.get.mockResolvedValue(JSON.stringify(existingTokens));
      mockRedisService.set.mockResolvedValue('OK');

      // Act
      jwtService.generateRefreshToken(testUserId, testEmail);

      // Assert
      await new Promise(resolve => setTimeout(resolve, 10));
      expect(mockRedisService.set).toHaveBeenCalledWith(
        `refresh_tokens:${testUserId}`,
        expect.stringContaining(newToken),
        7 * 24 * 60 * 60
      );

      // Verify that the oldest token is removed
      const storedTokens = JSON.parse(
        mockRedisService.set.mock.calls[0][1] as string
      );
      expect(storedTokens).toHaveLength(5);
      expect(storedTokens).not.toContain('token1');
      expect(storedTokens).toContain(newToken);
    });

    it('should handle Redis errors gracefully', () => {
      // Arrange
      const expectedToken = 'test-refresh-token';
      mockNestJwtService.sign.mockReturnValue(expectedToken);
      mockRedisService.get.mockRejectedValue(new Error('Redis connection lost'));

      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

      // Act
      const result = jwtService.generateRefreshToken(testUserId, testEmail);

      // Assert
      expect(result).toBe(expectedToken);

      // Wait for async error to be logged
      setTimeout(() => {
        expect(consoleSpy).toHaveBeenCalledWith(
          'Failed to store refresh token in Redis:',
          expect.any(Error)
        );
        consoleSpy.mockRestore();
      }, 10);
    });
  });

  describe('generateTokenPair', () => {
    it('should generate both access and refresh tokens', () => {
      // Arrange
      const expectedAccessToken = 'test-access-token';
      const expectedRefreshToken = 'test-refresh-token';

      mockNestJwtService.sign
        .mockReturnValueOnce(expectedAccessToken)
        .mockReturnValueOnce(expectedRefreshToken);

      mockRedisService.get.mockResolvedValue(null);
      mockRedisService.set.mockResolvedValue('OK');

      // Act
      const result = jwtService.generateTokenPair(testUserId, testEmail);

      // Assert
      expect(result).toEqual<TokenPair>({
        accessToken: expectedAccessToken,
        refreshToken: expectedRefreshToken
      });
      expect(mockNestJwtService.sign).toHaveBeenCalledTimes(2);
    });
  });

  describe('validateAccessToken', () => {
    it('should validate a valid access token', async () => {
      // Arrange
      const token = 'valid-access-token';
      const payload: JwtPayload = {
        sub: testUserId,
        email: testEmail,
        type: 'access',
        iat: Date.now() / 1000,
        exp: Date.now() / 1000 + 900
      };

      mockNestJwtService.verify.mockReturnValue(payload);
      mockRedisService.get.mockResolvedValue(null);

      // Act
      const result = await jwtService.validateAccessToken(token);

      // Assert
      expect(result).toEqual(payload);
      expect(mockNestJwtService.verify).toHaveBeenCalledWith(token, {
        secret: mockAppConfig.jwtConfig.accessSecret
      });
      expect(mockRedisService.get).toHaveBeenCalledWith(
        `blacklist:${testUserId}:${token}`
      );
    });

    it('should throw UnauthorizedException for wrong token type', async () => {
      // Arrange
      const token = 'refresh-token-used-as-access';
      const payload: JwtPayload = {
        sub: testUserId,
        email: testEmail,
        type: 'refresh',
        iat: Date.now() / 1000,
        exp: Date.now() / 1000 + 900
      };

      mockNestJwtService.verify.mockReturnValue(payload);

      // Act & Assert
      await expect(jwtService.validateAccessToken(token))
        .rejects.toThrow(UnauthorizedException);
      await expect(jwtService.validateAccessToken(token))
        .rejects.toThrow('Invalid token type');
    });

    it('should throw UnauthorizedException for blacklisted token', async () => {
      // Arrange
      const token = 'blacklisted-token';
      const payload: JwtPayload = {
        sub: testUserId,
        email: testEmail,
        type: 'access',
        iat: Date.now() / 1000,
        exp: Date.now() / 1000 + 900
      };

      mockNestJwtService.verify.mockReturnValue(payload);
      mockRedisService.get.mockResolvedValue('1');

      // Act & Assert
      await expect(jwtService.validateAccessToken(token))
        .rejects.toThrow(UnauthorizedException);
      await expect(jwtService.validateAccessToken(token))
        .rejects.toThrow('Token has been revoked');
    });

    it('should throw UnauthorizedException for expired token', async () => {
      // Arrange
      const token = 'expired-token';
      const error = new Error('jwt expired');
      error.name = 'TokenExpiredError';
      mockNestJwtService.verify.mockImplementation(() => {
        throw error;
      });

      // Act & Assert
      await expect(jwtService.validateAccessToken(token))
        .rejects.toThrow(UnauthorizedException);
      await expect(jwtService.validateAccessToken(token))
        .rejects.toThrow('Access token has expired');
    });

    it('should throw UnauthorizedException for invalid token', async () => {
      // Arrange
      const token = 'invalid-token';
      const error = new Error('invalid signature');
      error.name = 'JsonWebTokenError';
      mockNestJwtService.verify.mockImplementation(() => {
        throw error;
      });

      // Act & Assert
      await expect(jwtService.validateAccessToken(token))
        .rejects.toThrow(UnauthorizedException);
      await expect(jwtService.validateAccessToken(token))
        .rejects.toThrow('Invalid access token');
    });

    it('should rethrow unexpected errors', async () => {
      // Arrange
      const token = 'token-causing-error';
      const unexpectedError = new Error('Unexpected database error');
      mockNestJwtService.verify.mockImplementation(() => {
        throw unexpectedError;
      });

      // Act & Assert
      await expect(jwtService.validateAccessToken(token))
        .rejects.toThrow(unexpectedError);
    });
  });

  describe('validateRefreshToken', () => {
    it('should validate a valid refresh token', async () => {
      // Arrange
      const token = 'valid-refresh-token';
      const payload: JwtPayload = {
        sub: testUserId,
        email: testEmail,
        type: 'refresh',
        iat: Date.now() / 1000,
        exp: Date.now() / 1000 + 7 * 24 * 60 * 60
      };

      mockNestJwtService.verify.mockReturnValue(payload);
      mockRedisService.get.mockResolvedValue(JSON.stringify([token, 'another-token']));

      // Act
      const result = await jwtService.validateRefreshToken(token);

      // Assert
      expect(result).toEqual(payload);
      expect(mockNestJwtService.verify).toHaveBeenCalledWith(token, {
        secret: mockAppConfig.jwtConfig.refreshSecret
      });
      expect(mockRedisService.get).toHaveBeenCalledWith(`refresh_tokens:${testUserId}`);
    });

    it('should throw UnauthorizedException for non-existent refresh token', async () => {
      // Arrange
      const token = 'non-existent-refresh-token';
      const payload: JwtPayload = {
        sub: testUserId,
        email: testEmail,
        type: 'refresh',
        iat: Date.now() / 1000,
        exp: Date.now() / 1000 + 7 * 24 * 60 * 60
      };

      mockNestJwtService.verify.mockReturnValue(payload);
      mockRedisService.get.mockResolvedValue(JSON.stringify(['other-token']));

      // Act & Assert
      await expect(jwtService.validateRefreshToken(token))
        .rejects.toThrow(UnauthorizedException);
      await expect(jwtService.validateRefreshToken(token))
        .rejects.toThrow('Refresh token has been revoked or is invalid');
    });

    it('should handle invalid JSON in Redis gracefully', async () => {
      // Arrange
      const token = 'refresh-token';
      const payload: JwtPayload = {
        sub: testUserId,
        email: testEmail,
        type: 'refresh',
        iat: Date.now() / 1000,
        exp: Date.now() / 1000 + 7 * 24 * 60 * 60
      };

      mockNestJwtService.verify.mockReturnValue(payload);
      mockRedisService.get.mockResolvedValue('invalid-json-{');

      // Act & Assert
      await expect(jwtService.validateRefreshToken(token))
        .rejects.toThrow(UnauthorizedException);
      await expect(jwtService.validateRefreshToken(token))
        .rejects.toThrow('Refresh token has been revoked or is invalid');
    });
  });

  describe('refreshTokens', () => {
    it('should refresh tokens successfully', async () => {
      // Arrange
      const oldRefreshToken = 'old-refresh-token';
      const payload: JwtPayload = {
        sub: testUserId,
        email: testEmail,
        type: 'refresh',
        iat: Date.now() / 1000,
        exp: Date.now() / 1000 + 7 * 24 * 60 * 60
      };

      const newAccessToken = 'new-access-token';
      const newRefreshToken = 'new-refresh-token';

      // Mock validateRefreshToken
      mockNestJwtService.verify.mockReturnValue(payload);
      mockRedisService.get.mockResolvedValue(JSON.stringify([oldRefreshToken]));

      // Mock token generation
      mockNestJwtService.sign
        .mockReturnValueOnce(newAccessToken)
        .mockReturnValueOnce(newRefreshToken);

      mockRedisService.set.mockResolvedValue('OK');
      mockRedisService.del.mockResolvedValue(1);

      // Act
      const result = await jwtService.refreshTokens(oldRefreshToken);

      // Assert
      expect(result).toEqual<TokenPair>({
        accessToken: newAccessToken,
        refreshToken: newRefreshToken
      });
    });

    it('should throw error for invalid refresh token', async () => {
      // Arrange
      const invalidRefreshToken = 'invalid-refresh-token';
      const error = new Error('invalid signature');
      error.name = 'JsonWebTokenError';
      mockNestJwtService.verify.mockImplementation(() => {
        throw error;
      });

      // Act & Assert
      await expect(jwtService.refreshTokens(invalidRefreshToken))
        .rejects.toThrow(UnauthorizedException);
    });
  });

  describe('revokeAllRefreshTokens', () => {
    it('should delete all refresh tokens for a user', async () => {
      // Arrange
      mockRedisService.del.mockResolvedValue(1);

      // Act
      await jwtService.revokeAllRefreshTokens(testUserId);

      // Assert
      expect(mockRedisService.del).toHaveBeenCalledWith(`refresh_tokens:${testUserId}`);
    });

    it('should handle Redis errors', async () => {
      // Arrange
      const error = new Error('Redis connection lost');
      mockRedisService.del.mockRejectedValue(error);

      // Act & Assert
      await expect(jwtService.revokeAllRefreshTokens(testUserId))
        .rejects.toThrow(error);
    });
  });

  describe('blacklistAccessToken', () => {
    it('should blacklist an access token', async () => {
      // Arrange
      const token = 'access-token-to-blacklist';
      mockRedisService.set.mockResolvedValue('OK');

      // Act
      await jwtService.blacklistAccessToken(testUserId, token);

      // Assert
      expect(mockRedisService.set).toHaveBeenCalledWith(
        `blacklist:${testUserId}:${token}`,
        '1',
        15 * 60
      );
    });
  });

  describe('decodeToken', () => {
    it('should decode a token without verification', () => {
      // Arrange
      const token = 'token-to-decode';
      const payload: JwtPayload = {
        sub: testUserId,
        email: testEmail,
        type: 'access',
        iat: Date.now() / 1000,
        exp: Date.now() / 1000 + 900
      };
      mockNestJwtService.decode.mockReturnValue(payload);

      // Act
      const result = jwtService.decodeToken(token);

      // Assert
      expect(result).toEqual(payload);
      expect(mockNestJwtService.decode).toHaveBeenCalledWith(token);
    });

    it('should return null for invalid token', () => {
      // Arrange
      const invalidToken = 'invalid-token';
      mockNestJwtService.decode.mockImplementation(() => {
        throw new Error('Invalid token');
      });

      // Act
      const result = jwtService.decodeToken(invalidToken);

      // Assert
      expect(result).toBeNull();
    });
  });

  describe('getTokenExpiry', () => {
    it('should return token expiry date', () => {
      // Arrange
      const token = 'token-with-expiry';
      const expiryTimestamp = Date.now() / 1000 + 900;
      const payload: JwtPayload = {
        sub: testUserId,
        email: testEmail,
        type: 'access',
        exp: expiryTimestamp
      };
      mockNestJwtService.decode.mockReturnValue(payload);

      // Act
      const result = jwtService.getTokenExpiry(token);

      // Assert
      expect(result).toEqual(new Date(expiryTimestamp * 1000));
    });

    it('should return null for token without expiry', () => {
      // Arrange
      const token = 'token-without-expiry';
      const payload: JwtPayload = {
        sub: testUserId,
        email: testEmail,
        type: 'access'
      };
      mockNestJwtService.decode.mockReturnValue(payload);

      // Act
      const result = jwtService.getTokenExpiry(token);

      // Assert
      expect(result).toBeNull();
    });

    it('should return null for invalid token', () => {
      // Arrange
      mockNestJwtService.decode.mockReturnValue(null);

      // Act
      const result = jwtService.getTokenExpiry('invalid-token');

      // Assert
      expect(result).toBeNull();
    });
  });

  describe('isTokenExpired', () => {
    it('should return false for non-expired token', () => {
      // Arrange
      const token = 'non-expired-token';
      const futureExpiry = Date.now() / 1000 + 900;
      const payload: JwtPayload = {
        sub: testUserId,
        email: testEmail,
        type: 'access',
        exp: futureExpiry
      };
      mockNestJwtService.decode.mockReturnValue(payload);

      // Act
      const result = jwtService.isTokenExpired(token);

      // Assert
      expect(result).toBe(false);
    });

    it('should return true for expired token', () => {
      // Arrange
      const token = 'expired-token';
      const pastExpiry = Date.now() / 1000 - 900;
      const payload: JwtPayload = {
        sub: testUserId,
        email: testEmail,
        type: 'access',
        exp: pastExpiry
      };
      mockNestJwtService.decode.mockReturnValue(payload);

      // Act
      const result = jwtService.isTokenExpired(token);

      // Assert
      expect(result).toBe(true);
    });

    it('should return true for invalid token', () => {
      // Arrange
      mockNestJwtService.decode.mockReturnValue(null);

      // Act
      const result = jwtService.isTokenExpired('invalid-token');

      // Assert
      expect(result).toBe(true);
    });
  });
});