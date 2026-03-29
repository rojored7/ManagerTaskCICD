import { JwtService } from './jwt.service';
import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { RedisService } from '../../../common/infrastructure/redis/redis.service';

describe('JwtService', () => {
  let service: JwtService;
  let redisService: jest.Mocked<RedisService>;

  beforeEach(async () => {
    const mockRedisService = {
      set: jest.fn(),
      get: jest.fn(),
      del: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        JwtService,
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn((key: string) => {
              const config = {
                JWT_ACCESS_SECRET: 'test-access-secret',
                JWT_REFRESH_SECRET: 'test-refresh-secret',
                JWT_ACCESS_EXPIRATION: '15m',
                JWT_REFRESH_EXPIRATION: '7d',
              };
              return config[key];
            }),
          },
        },
        {
          provide: RedisService,
          useValue: mockRedisService,
        },
      ],
    }).compile();

    service = module.get<JwtService>(JwtService);
    redisService = module.get(RedisService);
  });

  describe('generateAccessToken', () => {
    it('debe generar access token válido', () => {
      const userId = 'user-123';
      const token = service.generateAccessToken(userId);

      expect(token).toBeDefined();
      expect(typeof token).toBe('string');
      expect(token.split('.')).toHaveLength(3); // JWT format
    });

    it('debe incluir userId en payload', async () => {
      const userId = 'user-123';
      redisService.get.mockResolvedValue(null); // Token not revoked
      const token = service.generateAccessToken(userId);
      const decoded = await service.verifyAccessToken(token);

      expect(decoded.userId).toBe(userId);
    });

    it('debe expirar en 15 minutos', async () => {
      const userId = 'user-123';
      redisService.get.mockResolvedValue(null); // Token not revoked
      const token = service.generateAccessToken(userId);
      const decoded = await service.verifyAccessToken(token);

      const now = Math.floor(Date.now() / 1000);
      const expectedExpiry = now + 15 * 60; // 15 minutes

      expect(decoded.exp).toBeGreaterThan(now);
      expect(decoded.exp).toBeLessThanOrEqual(expectedExpiry + 5); // 5s tolerance
    });
  });

  describe('generateRefreshToken', () => {
    it('debe generar refresh token válido', async () => {
      const userId = 'user-123';
      const token = await service.generateRefreshToken(userId);

      expect(token).toBeDefined();
      expect(token.split('.')).toHaveLength(3);
    });

    it('debe expirar en 7 días', async () => {
      const userId = 'user-123';
      const token = await service.generateRefreshToken(userId);
      const decoded = await service.verifyRefreshToken(token);

      const now = Math.floor(Date.now() / 1000);
      const expectedExpiry = now + 7 * 24 * 60 * 60; // 7 days

      expect(decoded.exp).toBeGreaterThan(now);
      expect(decoded.exp).toBeLessThanOrEqual(expectedExpiry + 60); // 1min tolerance
    });
  });

  describe('verifyAccessToken', () => {
    it('debe verificar token válido', async () => {
      const userId = 'user-123';
      redisService.get.mockResolvedValue(null); // Token not revoked
      const token = await service.generateAccessToken(userId);
      const decoded = await service.verifyAccessToken(token);

      expect(decoded.userId).toBe(userId);
    });

    it('debe rechazar token inválido', async () => {
      redisService.get.mockResolvedValue(null); // Token not revoked
      await expect(
        service.verifyAccessToken('invalid-token'),
      ).rejects.toThrow();
    });

    it('debe rechazar token expirado', async () => {
      // Mock expired token
      redisService.get.mockResolvedValue(null); // Token not revoked
      const expiredToken =
        'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJ1c2VyLTEyMyIsImlhdCI6MTYwMDAwMDAwMCwiZXhwIjoxNjAwMDAwOTAwfQ.fake';
      await expect(service.verifyAccessToken(expiredToken)).rejects.toThrow();
    });

    it('debe rechazar token revocado', async () => {
      const userId = 'user-123';
      const token = await service.generateAccessToken(userId);

      // Mock token as revoked
      redisService.get.mockResolvedValue('1');

      await expect(service.verifyAccessToken(token)).rejects.toThrow(
        'Token has been revoked',
      );
    });
  });

  describe('verifyRefreshToken', () => {
    it('debe verificar refresh token válido', () => {
      const userId = 'user-123';
      const token = service.generateRefreshToken(userId);
      const decoded = service.verifyRefreshToken(token);

      expect(decoded.userId).toBe(userId);
    });

    it('debe rechazar refresh token inválido', () => {
      expect(() => service.verifyRefreshToken('invalid-token')).toThrow(
        'Invalid refresh token',
      );
    });
  });

  describe('revokeToken', () => {
    it('debe agregar token a blacklist en Redis', async () => {
      const token = await service.generateAccessToken('user-123');
      await service.revokeToken(token);

      expect(redisService.set).toHaveBeenCalledWith(
        expect.stringContaining('blacklist:'),
        '1',
        expect.any(Number),
      );
    });

    it('debe rechazar token inválido sin exp', async () => {
      const invalidToken = 'invalid-token-without-exp';

      await expect(service.revokeToken(invalidToken)).rejects.toThrow(
        'Invalid token',
      );
    });

    it('debe verificar que token está revocado', async () => {
      const token = await service.generateAccessToken('user-123');
      redisService.get.mockResolvedValue('1');

      const isRevoked = await service.isTokenRevoked(token);
      expect(isRevoked).toBe(true);
    });

    it('debe verificar que token no está revocado', async () => {
      const token = await service.generateAccessToken('user-123');
      redisService.get.mockResolvedValue(null);

      const isRevoked = await service.isTokenRevoked(token);
      expect(isRevoked).toBe(false);
    });
  });
});
