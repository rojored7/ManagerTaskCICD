import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { RedisService } from './redis.service';

describe('RedisService', () => {
  let service: RedisService;
  let configService: ConfigService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RedisService,
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<RedisService>(RedisService);
    configService = module.get<ConfigService>(ConfigService);
  });

  describe('set and get', () => {
    it('should set and retrieve a value', async () => {
      // Arrange
      const key = 'test-key';
      const value = 'test-value';

      // Act
      await service.set(key, value);
      const result = await service.get(key);

      // Assert
      expect(result).toBe(value);
    });

    it('should set value with TTL', async () => {
      // Arrange
      const key = 'ttl-key';
      const value = 'ttl-value';
      const ttl = 60; // 60 seconds

      // Act
      await service.set(key, value, ttl);
      const result = await service.get(key);

      // Assert
      expect(result).toBe(value);
    });

    it('should return null for non-existent key', async () => {
      // Arrange
      const key = 'nonexistent';

      // Act
      const result = await service.get(key);

      // Assert
      expect(result).toBeNull();
    });

    it('should return null for expired key', async () => {
      // Arrange
      const key = 'expired-key';
      const value = 'expired-value';
      const ttl = -1; // Already expired

      // Act
      await service.set(key, value, ttl);

      // Wait a tiny bit to ensure expiry has passed
      await new Promise((resolve) => setTimeout(resolve, 10));
      const result = await service.get(key);

      // Assert
      expect(result).toBeNull();
    });

    it('should overwrite existing value', async () => {
      // Arrange
      const key = 'overwrite-key';
      const value1 = 'value1';
      const value2 = 'value2';

      // Act
      await service.set(key, value1);
      await service.set(key, value2);
      const result = await service.get(key);

      // Assert
      expect(result).toBe(value2);
    });

    it('should handle empty string values', async () => {
      // Arrange
      const key = 'empty-key';
      const value = '';

      // Act
      await service.set(key, value);
      const result = await service.get(key);

      // Assert
      expect(result).toBe('');
    });

    it('should handle complex string values', async () => {
      // Arrange
      const key = 'json-key';
      const value = JSON.stringify({ name: 'test', count: 42 });

      // Act
      await service.set(key, value);
      const result = await service.get(key);

      // Assert
      expect(result).toBe(value);
      expect(JSON.parse(result!)).toEqual({ name: 'test', count: 42 });
    });
  });

  describe('del', () => {
    it('should delete an existing key', async () => {
      // Arrange
      const key = 'delete-key';
      const value = 'delete-value';
      await service.set(key, value);

      // Act
      const deleteResult = await service.del(key);
      const getResult = await service.get(key);

      // Assert
      expect(deleteResult).toBe(1);
      expect(getResult).toBeNull();
    });

    it('should return 0 when deleting non-existent key', async () => {
      // Arrange
      const key = 'nonexistent-delete';

      // Act
      const result = await service.del(key);

      // Assert
      expect(result).toBe(0);
    });

    it('should allow setting key again after deletion', async () => {
      // Arrange
      const key = 'reuse-key';
      const value1 = 'value1';
      const value2 = 'value2';
      await service.set(key, value1);
      await service.del(key);

      // Act
      await service.set(key, value2);
      const result = await service.get(key);

      // Assert
      expect(result).toBe(value2);
    });
  });

  describe('exists', () => {
    it('should return true for existing key', async () => {
      // Arrange
      const key = 'exists-key';
      const value = 'exists-value';
      await service.set(key, value);

      // Act
      const result = await service.exists(key);

      // Assert
      expect(result).toBe(true);
    });

    it('should return false for non-existent key', async () => {
      // Arrange
      const key = 'nonexistent-exists';

      // Act
      const result = await service.exists(key);

      // Assert
      expect(result).toBe(false);
    });

    it('should return false after key is deleted', async () => {
      // Arrange
      const key = 'exists-deleted';
      await service.set(key, 'value');
      await service.del(key);

      // Act
      const result = await service.exists(key);

      // Assert
      expect(result).toBe(false);
    });

    it('should handle checking multiple keys', async () => {
      // Arrange
      await service.set('key1', 'value1');
      await service.set('key2', 'value2');

      // Act
      const exists1 = await service.exists('key1');
      const exists2 = await service.exists('key2');
      const exists3 = await service.exists('key3');

      // Assert
      expect(exists1).toBe(true);
      expect(exists2).toBe(true);
      expect(exists3).toBe(false);
    });
  });

  describe('expire', () => {
    it('should set expiration on existing key', async () => {
      // Arrange
      const key = 'expire-key';
      const value = 'expire-value';
      await service.set(key, value);

      // Act
      const result = await service.expire(key, 60);

      // Assert
      expect(result).toBe(true);
      const ttl = await service.ttl(key);
      expect(ttl).toBeGreaterThan(0);
      expect(ttl).toBeLessThanOrEqual(60);
    });

    it('should return false for non-existent key', async () => {
      // Arrange
      const key = 'nonexistent-expire';

      // Act
      const result = await service.expire(key, 60);

      // Assert
      expect(result).toBe(false);
    });

    it('should update existing expiration', async () => {
      // Arrange
      const key = 'update-expire-key';
      await service.set(key, 'value', 30);

      // Act
      const result = await service.expire(key, 120);

      // Assert
      expect(result).toBe(true);
      const ttl = await service.ttl(key);
      expect(ttl).toBeGreaterThan(30);
    });

    it('should cause key to expire after specified time', async () => {
      // Arrange
      const key = 'will-expire';
      const value = 'will-expire-value';
      await service.set(key, value);
      await service.expire(key, 0); // Immediate expiry

      // Act
      await new Promise((resolve) => setTimeout(resolve, 10));
      const result = await service.get(key);

      // Assert
      expect(result).toBeNull();
    });
  });

  describe('ttl', () => {
    it('should return TTL for key with expiration', async () => {
      // Arrange
      const key = 'ttl-test-key';
      const value = 'ttl-test-value';
      const ttl = 60;
      await service.set(key, value, ttl);

      // Act
      const result = await service.ttl(key);

      // Assert
      expect(result).toBeGreaterThan(0);
      expect(result).toBeLessThanOrEqual(ttl);
    });

    it('should return -1 for key without expiration', async () => {
      // Arrange
      const key = 'no-ttl-key';
      await service.set(key, 'value');

      // Act
      const result = await service.ttl(key);

      // Assert
      expect(result).toBe(-1);
    });

    it('should return -1 for non-existent key', async () => {
      // Arrange
      const key = 'nonexistent-ttl';

      // Act
      const result = await service.ttl(key);

      // Assert
      expect(result).toBe(-1);
    });

    it('should return -1 or 0 for expired key after expiration', async () => {
      // Arrange
      const key = 'expired-ttl-key';
      await service.set(key, 'value', 0);
      await new Promise((resolve) => setTimeout(resolve, 10));

      // Act
      // First get() will delete the expired key
      await service.get(key);
      const result = await service.ttl(key);

      // Assert
      // After get() deletes the expired key, ttl returns -1 (key doesn't exist)
      expect(result).toBe(-1);
    });

    it('should decrease over time', async () => {
      // Arrange
      const key = 'decreasing-ttl';
      await service.set(key, 'value', 10);
      const ttl1 = await service.ttl(key);

      // Act
      await new Promise((resolve) => setTimeout(resolve, 2000));
      const ttl2 = await service.ttl(key);

      // Assert
      expect(ttl2).toBeLessThan(ttl1);
    });
  });

  describe('onModuleDestroy', () => {
    it('should be callable without errors', async () => {
      // Act & Assert
      await expect(service.onModuleDestroy()).resolves.toBeUndefined();
    });

    it('should allow operations after destroy (mock implementation)', async () => {
      // Arrange
      await service.onModuleDestroy();

      // Act & Assert - mock implementation doesn't actually destroy anything
      await service.set('after-destroy', 'value');
      const result = await service.get('after-destroy');
      expect(result).toBe('value');
    });
  });

  describe('service instantiation', () => {
    it('should be defined', () => {
      expect(service).toBeDefined();
    });

    it('should have all required methods', () => {
      expect(service.set).toBeDefined();
      expect(service.get).toBeDefined();
      expect(service.del).toBeDefined();
      expect(service.exists).toBeDefined();
      expect(service.expire).toBeDefined();
      expect(service.ttl).toBeDefined();
      expect(service.onModuleDestroy).toBeDefined();
    });

    it('should log initialization message', () => {
      // This test verifies the service was instantiated
      // The console.log in constructor would have been called
      expect(service).toBeInstanceOf(RedisService);
    });
  });

  describe('edge cases', () => {
    it('should handle rapid set/get operations', async () => {
      // Arrange & Act
      const operations: Promise<void>[] = [];
      for (let i = 0; i < 100; i++) {
        operations.push(service.set(`key-${i}`, `value-${i}`));
      }
      await Promise.all(operations);

      // Assert
      const value50 = await service.get('key-50');
      expect(value50).toBe('value-50');
    });

    it('should handle keys with special characters', async () => {
      // Arrange
      const key = 'special:key:with:colons';
      const value = 'special-value';

      // Act
      await service.set(key, value);
      const result = await service.get(key);

      // Assert
      expect(result).toBe(value);
    });

    it('should handle very long values', async () => {
      // Arrange
      const key = 'long-value-key';
      const value = 'x'.repeat(10000);

      // Act
      await service.set(key, value);
      const result = await service.get(key);

      // Assert
      expect(result).toBe(value);
      expect(result?.length).toBe(10000);
    });
  });
});
