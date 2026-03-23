import * as Redis from 'ioredis';
import { v4 as uuidv4 } from 'uuid';

describe('Redis Integration Tests', () => {
  let redisClient: Redis.Redis;
  const testKeyPrefix = 'taskmanager:test:';

  beforeAll(() => {
    redisClient = new Redis.Redis({
      host: 'localhost',
      port: 6381,
      db: 0,
      keyPrefix: testKeyPrefix
    });
  });

  afterAll(async () => {
    // Clean up test keys
    const keys = await redisClient.keys('*');
    if (keys.length > 0) {
      await redisClient.del(...keys);
    }
    await redisClient.quit();
  });

  describe('Redis Connection', () => {
    it('should connect to Redis server', async () => {
      const ping = await redisClient.ping();
      expect(ping).toBe('PONG');
    });

    it('should have correct configuration', async () => {
      const info = await redisClient.info('server');
      expect(info).toContain('redis_version');
      expect(info).toContain('tcp_port:6379'); // Internal port
    });
  });

  describe('Token Storage Operations', () => {
    describe('Refresh Token Management', () => {
      const userId = uuidv4();
      const refreshToken = 'refresh_token_' + uuidv4();

      it('should store refresh token with TTL', async () => {
        const key = `refresh-token:${userId}:${refreshToken}`;
        const tokenData = {
          userId,
          createdAt: new Date().toISOString(),
          deviceInfo: 'Chrome/Windows'
        };

        await redisClient.setex(
          key,
          604800, // 7 days in seconds
          JSON.stringify(tokenData)
        );

        const stored = await redisClient.get(key);
        expect(JSON.parse(stored!)).toEqual(tokenData);

        const ttl = await redisClient.ttl(key);
        expect(ttl).toBeGreaterThan(604700);
        expect(ttl).toBeLessThanOrEqual(604800);
      });

      it('should retrieve refresh token', async () => {
        const key = `refresh-token:${userId}:${refreshToken}`;
        const stored = await redisClient.get(key);

        expect(stored).toBeTruthy();
        const tokenData = JSON.parse(stored!);
        expect(tokenData.userId).toBe(userId);
      });

      it('should delete refresh token', async () => {
        const key = `refresh-token:${userId}:${refreshToken}`;

        const deleted = await redisClient.del(key);
        expect(deleted).toBe(1);

        const result = await redisClient.get(key);
        expect(result).toBeNull();
      });

      it('should list all refresh tokens for a user', async () => {
        // Store multiple tokens
        const tokens = [];
        for (let i = 0; i < 3; i++) {
          const token = `token_${i}_${uuidv4()}`;
          tokens.push(token);
          await redisClient.setex(
            `refresh-token:${userId}:${token}`,
            3600,
            JSON.stringify({ userId, device: `Device ${i}` })
          );
        }

        const keys = await redisClient.keys(`refresh-token:${userId}:*`);
        expect(keys).toHaveLength(3);

        // Clean up
        await redisClient.del(...keys);
      });
    });

    describe('Email Verification Token', () => {
      const email = 'test@example.com';
      const verificationToken = uuidv4();

      it('should store verification token with 15 minute TTL', async () => {
        const key = `email-verification:${verificationToken}`;
        const tokenData = {
          email,
          createdAt: new Date().toISOString()
        };

        await redisClient.setex(
          key,
          900, // 15 minutes
          JSON.stringify(tokenData)
        );

        const ttl = await redisClient.ttl(key);
        expect(ttl).toBeGreaterThan(890);
        expect(ttl).toBeLessThanOrEqual(900);
      });

      it('should retrieve and delete verification token atomically', async () => {
        const key = `email-verification:${verificationToken}`;

        // Use GET and DEL in a transaction
        const multi = redisClient.multi();
        multi.get(key);
        multi.del(key);

        const results = await multi.exec();

        expect(results).toHaveLength(2);
        const [getResult, delResult] = results!;

        expect(getResult[1]).toBeTruthy();
        const tokenData = JSON.parse(getResult[1] as string);
        expect(tokenData.email).toBe(email);

        expect(delResult[1]).toBe(1);

        // Verify token is deleted
        const afterDelete = await redisClient.get(key);
        expect(afterDelete).toBeNull();
      });
    });

    describe('Password Reset Token', () => {
      const userId = uuidv4();
      const resetToken = uuidv4();

      it('should store reset token with custom TTL', async () => {
        const key = `password-reset:${resetToken}`;
        const tokenData = {
          userId,
          createdAt: new Date().toISOString(),
          ip: '192.168.1.1'
        };

        await redisClient.setex(
          key,
          900, // 15 minutes
          JSON.stringify(tokenData)
        );

        const stored = await redisClient.get(key);
        expect(JSON.parse(stored!)).toEqual(tokenData);
      });

      it('should check if reset token exists', async () => {
        const key = `password-reset:${resetToken}`;

        const exists = await redisClient.exists(key);
        expect(exists).toBe(1);

        const nonExistentKey = `password-reset:${uuidv4()}`;
        const notExists = await redisClient.exists(nonExistentKey);
        expect(notExists).toBe(0);
      });
    });

    describe('Token Blacklist', () => {
      const blacklistedToken = uuidv4();

      it('should add token to blacklist', async () => {
        const key = `blacklist:${blacklistedToken}`;
        const blacklistData = {
          reason: 'user_logout',
          blacklistedAt: new Date().toISOString()
        };

        // Set with TTL matching original token expiry
        await redisClient.setex(
          key,
          900,
          JSON.stringify(blacklistData)
        );

        const isBlacklisted = await redisClient.exists(key);
        expect(isBlacklisted).toBe(1);
      });

      it('should check if token is blacklisted', async () => {
        const key = `blacklist:${blacklistedToken}`;
        const exists = await redisClient.exists(key);
        expect(exists).toBe(1);
      });

      it('should auto-expire blacklisted tokens', async () => {
        const tempToken = uuidv4();
        const key = `blacklist:${tempToken}`;

        await redisClient.setex(key, 1, 'blacklisted');

        // Wait for expiration
        await new Promise(resolve => setTimeout(resolve, 1100));

        const exists = await redisClient.exists(key);
        expect(exists).toBe(0);
      });
    });
  });

  describe('Session Management', () => {
    const sessionId = uuidv4();
    const userId = uuidv4();

    it('should store session data', async () => {
      const key = `session:${sessionId}`;
      const sessionData = {
        userId,
        loginTime: new Date().toISOString(),
        ip: '192.168.1.100',
        userAgent: 'Mozilla/5.0'
      };

      await redisClient.setex(
        key,
        86400, // 24 hours
        JSON.stringify(sessionData)
      );

      const stored = await redisClient.get(key);
      expect(JSON.parse(stored!)).toEqual(sessionData);
    });

    it('should update session last activity', async () => {
      const key = `session:${sessionId}`;
      const session = await redisClient.get(key);
      const sessionData = JSON.parse(session!);

      sessionData.lastActivity = new Date().toISOString();

      await redisClient.setex(
        key,
        86400,
        JSON.stringify(sessionData)
      );

      const updated = await redisClient.get(key);
      expect(JSON.parse(updated!).lastActivity).toBeTruthy();
    });

    it('should extend session TTL on activity', async () => {
      const key = `session:${sessionId}`;

      // Extend TTL
      const result = await redisClient.expire(key, 86400);
      expect(result).toBe(1);

      const ttl = await redisClient.ttl(key);
      expect(ttl).toBeGreaterThan(86390);
    });

    it('should delete session on logout', async () => {
      const key = `session:${sessionId}`;

      const deleted = await redisClient.del(key);
      expect(deleted).toBe(1);

      const result = await redisClient.get(key);
      expect(result).toBeNull();
    });
  });

  describe('Caching Operations', () => {
    describe('User Cache', () => {
      const userId = uuidv4();
      const userData = {
        id: userId,
        email: 'cache@example.com',
        firstName: 'Cache',
        lastName: 'Test',
        preferences: { theme: 'dark' }
      };

      it('should cache user data', async () => {
        const key = `cache:user:${userId}`;

        await redisClient.setex(
          key,
          3600, // 1 hour cache
          JSON.stringify(userData)
        );

        const cached = await redisClient.get(key);
        expect(JSON.parse(cached!)).toEqual(userData);
      });

      it('should invalidate user cache on update', async () => {
        const key = `cache:user:${userId}`;

        const deleted = await redisClient.del(key);
        expect(deleted).toBe(1);

        const result = await redisClient.get(key);
        expect(result).toBeNull();
      });

      it('should implement cache-aside pattern', async () => {
        const key = `cache:user:${userId}`;

        // Check cache
        let cached = await redisClient.get(key);

        if (!cached) {
          // Simulate database fetch
          const dbData = userData;

          // Store in cache
          await redisClient.setex(key, 3600, JSON.stringify(dbData));
          cached = JSON.stringify(dbData);
        }

        expect(JSON.parse(cached)).toEqual(userData);
      });
    });

    describe('Query Result Cache', () => {
      it('should cache query results', async () => {
        const queryHash = 'query:users:active:page1';
        const results = [
          { id: '1', name: 'User 1' },
          { id: '2', name: 'User 2' }
        ];

        await redisClient.setex(
          queryHash,
          300, // 5 minutes
          JSON.stringify(results)
        );

        const cached = await redisClient.get(queryHash);
        expect(JSON.parse(cached!)).toEqual(results);
      });

      it('should invalidate related caches on data change', async () => {
        // Store multiple related caches
        const cacheKeys = [
          'query:users:active:page1',
          'query:users:active:page2',
          'query:users:count'
        ];

        for (const key of cacheKeys) {
          await redisClient.setex(key, 300, JSON.stringify({ data: 'cached' }));
        }

        // Invalidate all user-related caches
        const pattern = 'query:users:*';
        const keys = await redisClient.keys(pattern);

        if (keys.length > 0) {
          const deleted = await redisClient.del(...keys);
          expect(deleted).toBe(keys.length);
        }

        // Verify caches are cleared
        for (const key of cacheKeys) {
          const result = await redisClient.get(key);
          expect(result).toBeNull();
        }
      });
    });
  });

  describe('Rate Limiting', () => {
    const identifier = '192.168.1.100';

    it('should implement sliding window rate limit', async () => {
      const key = `ratelimit:login:${identifier}`;
      const window = 3600; // 1 hour
      const maxAttempts = 5;

      // Simulate multiple attempts
      for (let i = 0; i < maxAttempts; i++) {
        const now = Date.now();
        await redisClient.zadd(key, now, `${now}-${i}`);
      }

      // Set expiry on the sorted set
      await redisClient.expire(key, window);

      // Count attempts in window
      const windowStart = Date.now() - (window * 1000);
      const attempts = await redisClient.zcount(key, windowStart, '+inf');

      expect(attempts).toBe(maxAttempts);
    });

    it('should block after rate limit exceeded', async () => {
      const key = `ratelimit:login:${identifier}`;
      const window = 3600;
      const maxAttempts = 5;

      const windowStart = Date.now() - (window * 1000);
      const attempts = await redisClient.zcount(key, windowStart, '+inf');

      const isBlocked = attempts >= maxAttempts;
      expect(isBlocked).toBe(true);
    });

    it('should clean old rate limit entries', async () => {
      const key = `ratelimit:login:${identifier}`;
      const window = 3600;
      const windowStart = Date.now() - (window * 1000);

      // Remove old entries
      const removed = await redisClient.zremrangebyscore(key, '-inf', windowStart);
      expect(removed).toBeGreaterThanOrEqual(0);

      // Check remaining entries
      const remaining = await redisClient.zcount(key, windowStart, '+inf');
      expect(remaining).toBeGreaterThanOrEqual(0);
    });
  });

  describe('Atomic Operations', () => {
    it('should increment counters atomically', async () => {
      const key = 'counter:page_views';

      // Multiple increments
      const results = await Promise.all([
        redisClient.incr(key),
        redisClient.incr(key),
        redisClient.incr(key)
      ]);

      // Results should be sequential
      expect(results).toEqual([1, 2, 3]);

      const final = await redisClient.get(key);
      expect(parseInt(final!)).toBe(3);
    });

    it('should use SETNX for distributed locks', async () => {
      const lockKey = 'lock:resource:123';
      const lockValue = uuidv4();
      const ttl = 10; // 10 seconds

      // Try to acquire lock
      const acquired = await redisClient.set(
        lockKey,
        lockValue,
        'NX',
        'EX',
        ttl
      );

      expect(acquired).toBe('OK');

      // Try to acquire again (should fail)
      const secondAttempt = await redisClient.set(
        lockKey,
        'another-value',
        'NX',
        'EX',
        ttl
      );

      expect(secondAttempt).toBeNull();

      // Release lock (only if we own it)
      const script = `
        if redis.call("get", KEYS[1]) == ARGV[1] then
          return redis.call("del", KEYS[1])
        else
          return 0
        end
      `;

      const released = await redisClient.eval(script, 1, lockKey, lockValue);
      expect(released).toBe(1);
    });
  });

  describe('Pub/Sub Operations', () => {
    let subscriber: Redis.Redis;
    let publisher: Redis.Redis;

    beforeAll(() => {
      subscriber = new Redis.Redis({
        host: 'localhost',
        port: 6381,
        keyPrefix: testKeyPrefix
      });
      publisher = new Redis.Redis({
        host: 'localhost',
        port: 6381,
        keyPrefix: testKeyPrefix
      });
    });

    afterAll(async () => {
      await subscriber.quit();
      await publisher.quit();
    });

    it('should publish and receive messages', (done) => {
      const channel = 'notifications';
      const message = { type: 'user_login', userId: uuidv4() };

      subscriber.on('message', (receivedChannel, receivedMessage) => {
        expect(receivedChannel).toBe(testKeyPrefix + channel);
        expect(JSON.parse(receivedMessage)).toEqual(message);
        done();
      });

      subscriber.subscribe(channel).then(() => {
        publisher.publish(channel, JSON.stringify(message));
      });
    });
  });

  describe('Performance Metrics', () => {
    it('should handle high throughput operations', async () => {
      const operations = 1000;
      const startTime = Date.now();
      const promises = [];

      for (let i = 0; i < operations; i++) {
        promises.push(
          redisClient.set(`perf:key:${i}`, `value${i}`, 'EX', 60)
        );
      }

      await Promise.all(promises);
      const duration = Date.now() - startTime;

      // Should handle 1000 operations quickly
      expect(duration).toBeLessThan(1000); // Less than 1 second

      const opsPerSecond = (operations / duration) * 1000;
      expect(opsPerSecond).toBeGreaterThan(1000); // More than 1000 ops/sec

      // Clean up
      const keys = await redisClient.keys('perf:key:*');
      if (keys.length > 0) {
        await redisClient.del(...keys);
      }
    });

    it('should maintain low latency for single operations', async () => {
      const latencies = [];

      for (let i = 0; i < 10; i++) {
        const start = Date.now();
        await redisClient.set(`latency:test:${i}`, 'value', 'EX', 60);
        latencies.push(Date.now() - start);
      }

      const avgLatency = latencies.reduce((a, b) => a + b, 0) / latencies.length;
      expect(avgLatency).toBeLessThan(10); // Less than 10ms average

      // Clean up
      const keys = await redisClient.keys('latency:test:*');
      if (keys.length > 0) {
        await redisClient.del(...keys);
      }
    });
  });
});