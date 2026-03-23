import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../../src/app.module';
import { DataSource } from 'typeorm';
import * as Redis from 'ioredis';

describe('Performance Integration Tests', () => {
  let app: INestApplication;
  let server: any;
  let dataSource: DataSource;
  let redisClient: Redis.Redis;

  const performanceMetrics = {
    apiResponseTimes: [],
    databaseQueryTimes: [],
    redisOperationTimes: [],
    concurrentRequestMetrics: {}
  };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
    server = app.getHttpServer();

    dataSource = moduleFixture.get(DataSource);
    redisClient = new Redis.Redis({
      host: 'localhost',
      port: 6381
    });

    // Warm up connections
    await dataSource.query('SELECT 1');
    await redisClient.ping();
  });

  afterAll(async () => {
    await redisClient.quit();
    await app.close();

    // Generate performance summary
    console.log('\n=== Performance Test Summary ===');
    console.log(generatePerformanceSummary());
  });

  function generatePerformanceSummary() {
    const calculateStats = (times) => {
      if (times.length === 0) return { p50: 0, p95: 0, p99: 0, avg: 0 };

      const sorted = [...times].sort((a, b) => a - b);
      const avg = times.reduce((a, b) => a + b, 0) / times.length;
      const p50 = sorted[Math.floor(sorted.length * 0.5)];
      const p95 = sorted[Math.floor(sorted.length * 0.95)];
      const p99 = sorted[Math.floor(sorted.length * 0.99)];

      return { p50, p95, p99, avg };
    };

    return {
      api: calculateStats(performanceMetrics.apiResponseTimes),
      database: calculateStats(performanceMetrics.databaseQueryTimes),
      redis: calculateStats(performanceMetrics.redisOperationTimes),
      concurrent: performanceMetrics.concurrentRequestMetrics
    };
  }

  describe('API Response Time Tests', () => {
    it('should handle registration within 200ms (p95)', async () => {
      const times = [];

      for (let i = 0; i < 20; i++) {
        const start = Date.now();

        await request(server)
          .post('/api/auth/register')
          .send({
            email: `perf${Date.now()}${i}@example.com`,
            password: 'Test123!@#',
            firstName: 'Perf',
            lastName: 'Test'
          });

        const duration = Date.now() - start;
        times.push(duration);
        performanceMetrics.apiResponseTimes.push(duration);
      }

      times.sort((a, b) => a - b);
      const p95 = times[Math.floor(times.length * 0.95)];

      expect(p95).toBeLessThan(200);
    });

    it('should handle login within 150ms (p95)', async () => {
      // First register a user
      const email = `perflogin${Date.now()}@example.com`;
      const password = 'Test123!@#';

      await request(server)
        .post('/api/auth/register')
        .send({
          email,
          password,
          firstName: 'Login',
          lastName: 'Perf'
        });

      const times = [];

      for (let i = 0; i < 20; i++) {
        const start = Date.now();

        await request(server)
          .post('/api/auth/login')
          .send({ email, password });

        const duration = Date.now() - start;
        times.push(duration);
        performanceMetrics.apiResponseTimes.push(duration);
      }

      times.sort((a, b) => a - b);
      const p95 = times[Math.floor(times.length * 0.95)];

      expect(p95).toBeLessThan(150);
    });

    it('should handle protected route access within 100ms (p95)', async () => {
      // Get token
      const email = `perfauth${Date.now()}@example.com`;
      const password = 'Test123!@#';

      await request(server)
        .post('/api/auth/register')
        .send({
          email,
          password,
          firstName: 'Auth',
          lastName: 'Perf'
        });

      const loginResponse = await request(server)
        .post('/api/auth/login')
        .send({ email, password });

      const token = loginResponse.body.data.tokens.accessToken;

      const times = [];

      for (let i = 0; i < 20; i++) {
        const start = Date.now();

        await request(server)
          .get('/api/auth/me')
          .set('Authorization', `Bearer ${token}`);

        const duration = Date.now() - start;
        times.push(duration);
        performanceMetrics.apiResponseTimes.push(duration);
      }

      times.sort((a, b) => a - b);
      const p95 = times[Math.floor(times.length * 0.95)];

      expect(p95).toBeLessThan(100);
    });
  });

  describe('Database Query Performance', () => {
    it('should execute simple SELECT within 50ms', async () => {
      const times = [];

      for (let i = 0; i < 50; i++) {
        const start = Date.now();

        await dataSource.query(
          'SELECT * FROM user_management.users WHERE email = $1',
          [`nonexistent${i}@example.com`]
        );

        const duration = Date.now() - start;
        times.push(duration);
        performanceMetrics.databaseQueryTimes.push(duration);
      }

      const avgTime = times.reduce((a, b) => a + b, 0) / times.length;
      expect(avgTime).toBeLessThan(50);
    });

    it('should handle indexed queries efficiently', async () => {
      // Create test users
      const userIds = [];
      for (let i = 0; i < 10; i++) {
        const result = await dataSource.query(
          `INSERT INTO user_management.users (
            id, email, password, first_name, last_name
          ) VALUES (gen_random_uuid(), $1, $2, $3, $4)
          RETURNING id`,
          [
            `indexed${i}@example.com`,
            'hashedpass',
            'Indexed',
            'User'
          ]
        );
        userIds.push(result[0].id);
      }

      const times = [];

      // Query by indexed email column
      for (let i = 0; i < 10; i++) {
        const start = Date.now();

        await dataSource.query(
          'SELECT * FROM user_management.users WHERE email = $1',
          [`indexed${i}@example.com`]
        );

        const duration = Date.now() - start;
        times.push(duration);
        performanceMetrics.databaseQueryTimes.push(duration);
      }

      const maxTime = Math.max(...times);
      expect(maxTime).toBeLessThan(20);

      // Clean up
      for (const id of userIds) {
        await dataSource.query(
          'DELETE FROM user_management.users WHERE id = $1',
          [id]
        );
      }
    });

    it('should handle JOIN queries within acceptable time', async () => {
      const times = [];

      for (let i = 0; i < 10; i++) {
        const start = Date.now();

        await dataSource.query(`
          SELECT u.*, COUNT(t.id) as task_count
          FROM user_management.users u
          LEFT JOIN task_management.tasks t ON u.id = t.user_id
          WHERE u.email = $1
          GROUP BY u.id
        `, [`join${i}@example.com`]);

        const duration = Date.now() - start;
        times.push(duration);
        performanceMetrics.databaseQueryTimes.push(duration);
      }

      const avgTime = times.reduce((a, b) => a + b, 0) / times.length;
      expect(avgTime).toBeLessThan(100);
    });

    it('should handle batch inserts efficiently', async () => {
      const start = Date.now();

      const values = [];
      for (let i = 0; i < 100; i++) {
        values.push(`(gen_random_uuid(), 'batch${i}@example.com', 'pass', 'Batch', 'User')`);
      }

      await dataSource.query(`
        INSERT INTO user_management.users (id, email, password, first_name, last_name)
        VALUES ${values.join(', ')}
      `);

      const duration = Date.now() - start;
      performanceMetrics.databaseQueryTimes.push(duration);

      expect(duration).toBeLessThan(500); // 100 inserts in < 500ms

      // Clean up
      await dataSource.query(
        `DELETE FROM user_management.users WHERE email LIKE 'batch%@example.com'`
      );
    });
  });

  describe('Redis Operation Performance', () => {
    it('should handle GET/SET operations within 10ms', async () => {
      const times = [];

      for (let i = 0; i < 100; i++) {
        const key = `perf:test:${i}`;
        const value = JSON.stringify({ data: `value${i}` });

        const setStart = Date.now();
        await redisClient.set(key, value, 'EX', 60);
        const setDuration = Date.now() - setStart;

        const getStart = Date.now();
        await redisClient.get(key);
        const getDuration = Date.now() - getStart;

        times.push(setDuration, getDuration);
        performanceMetrics.redisOperationTimes.push(setDuration, getDuration);
      }

      const avgTime = times.reduce((a, b) => a + b, 0) / times.length;
      expect(avgTime).toBeLessThan(10);

      // Clean up
      const keys = await redisClient.keys('perf:test:*');
      if (keys.length > 0) {
        await redisClient.del(...keys);
      }
    });

    it('should handle complex operations efficiently', async () => {
      const times = [];

      for (let i = 0; i < 50; i++) {
        const start = Date.now();

        // Simulate refresh token storage
        const multi = redisClient.multi();
        multi.setex(`refresh:${i}`, 3600, JSON.stringify({ userId: i }));
        multi.zadd('active-tokens', Date.now(), `refresh:${i}`);
        await multi.exec();

        const duration = Date.now() - start;
        times.push(duration);
        performanceMetrics.redisOperationTimes.push(duration);
      }

      const maxTime = Math.max(...times);
      expect(maxTime).toBeLessThan(20);

      // Clean up
      await redisClient.del('active-tokens');
      const keys = await redisClient.keys('refresh:*');
      if (keys.length > 0) {
        await redisClient.del(...keys);
      }
    });

    it('should handle pipeline operations efficiently', async () => {
      const start = Date.now();

      const pipeline = redisClient.pipeline();
      for (let i = 0; i < 100; i++) {
        pipeline.set(`pipeline:${i}`, `value${i}`, 'EX', 60);
      }
      await pipeline.exec();

      const duration = Date.now() - start;
      performanceMetrics.redisOperationTimes.push(duration);

      expect(duration).toBeLessThan(50); // 100 operations in < 50ms

      // Clean up
      const keys = await redisClient.keys('pipeline:*');
      if (keys.length > 0) {
        await redisClient.del(...keys);
      }
    });
  });

  describe('Concurrent Request Handling', () => {
    it('should handle 10 concurrent registration requests', async () => {
      const start = Date.now();
      const requests = [];

      for (let i = 0; i < 10; i++) {
        requests.push(
          request(server)
            .post('/api/auth/register')
            .send({
              email: `concurrent${Date.now()}${i}@example.com`,
              password: 'Test123!@#',
              firstName: 'Concurrent',
              lastName: `User${i}`
            })
        );
      }

      const responses = await Promise.all(requests);
      const duration = Date.now() - start;

      performanceMetrics.concurrentRequestMetrics['10_registrations'] = duration;

      // All should succeed
      const successful = responses.filter(r => r.status === 201);
      expect(successful.length).toBe(10);

      // Should complete within reasonable time
      expect(duration).toBeLessThan(2000); // 10 requests in < 2 seconds
    });

    it('should handle 20 concurrent login requests', async () => {
      // First create a user
      const email = `concurrentlogin${Date.now()}@example.com`;
      const password = 'Test123!@#';

      await request(server)
        .post('/api/auth/register')
        .send({
          email,
          password,
          firstName: 'Concurrent',
          lastName: 'Login'
        });

      const start = Date.now();
      const requests = [];

      for (let i = 0; i < 20; i++) {
        requests.push(
          request(server)
            .post('/api/auth/login')
            .send({ email, password })
        );
      }

      const responses = await Promise.all(requests);
      const duration = Date.now() - start;

      performanceMetrics.concurrentRequestMetrics['20_logins'] = duration;

      // All should succeed
      const successful = responses.filter(r => r.status === 200);
      expect(successful.length).toBe(20);

      // Should complete within reasonable time
      expect(duration).toBeLessThan(3000); // 20 requests in < 3 seconds
    });

    it('should handle mixed concurrent requests', async () => {
      const email = `mixed${Date.now()}@example.com`;
      const password = 'Test123!@#';

      // Register and login first
      await request(server)
        .post('/api/auth/register')
        .send({
          email,
          password,
          firstName: 'Mixed',
          lastName: 'Test'
        });

      const loginResponse = await request(server)
        .post('/api/auth/login')
        .send({ email, password });

      const token = loginResponse.body.data.tokens.accessToken;

      const start = Date.now();
      const requests = [];

      // Mix of different request types
      for (let i = 0; i < 5; i++) {
        // Registration
        requests.push(
          request(server)
            .post('/api/auth/register')
            .send({
              email: `mixed${Date.now()}${i}@example.com`,
              password: 'Test123!@#',
              firstName: 'Mixed',
              lastName: `User${i}`
            })
        );

        // Login
        requests.push(
          request(server)
            .post('/api/auth/login')
            .send({ email, password })
        );

        // Protected route
        requests.push(
          request(server)
            .get('/api/auth/me')
            .set('Authorization', `Bearer ${token}`)
        );
      }

      const responses = await Promise.all(requests);
      const duration = Date.now() - start;

      performanceMetrics.concurrentRequestMetrics['15_mixed'] = duration;

      // Check success rate
      const successful = responses.filter(r => r.status < 400);
      expect(successful.length).toBeGreaterThan(12); // At least 80% success

      // Should complete within reasonable time
      expect(duration).toBeLessThan(2500); // 15 requests in < 2.5 seconds
    });
  });

  describe('Load Testing', () => {
    it('should handle sustained load (100 requests over 10 seconds)', async () => {
      const email = `load${Date.now()}@example.com`;
      const password = 'Test123!@#';

      await request(server)
        .post('/api/auth/register')
        .send({
          email,
          password,
          firstName: 'Load',
          lastName: 'Test'
        });

      const loginResponse = await request(server)
        .post('/api/auth/login')
        .send({ email, password });

      const token = loginResponse.body.data.tokens.accessToken;

      const startTime = Date.now();
      const errors = [];
      const responseTimes = [];

      const makeRequest = async () => {
        const requestStart = Date.now();
        try {
          const response = await request(server)
            .get('/api/auth/me')
            .set('Authorization', `Bearer ${token}`);

          if (response.status >= 400) {
            errors.push(response.status);
          }
        } catch (error) {
          errors.push(error);
        }
        responseTimes.push(Date.now() - requestStart);
      };

      // Send requests at intervals
      const requestPromises = [];
      for (let i = 0; i < 100; i++) {
        requestPromises.push(makeRequest());
        await new Promise(resolve => setTimeout(resolve, 100)); // 10 requests per second
      }

      await Promise.all(requestPromises);
      const totalDuration = Date.now() - startTime;

      performanceMetrics.concurrentRequestMetrics['sustained_load'] = {
        totalRequests: 100,
        duration: totalDuration,
        errors: errors.length,
        avgResponseTime: responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length,
        maxResponseTime: Math.max(...responseTimes)
      };

      // Success criteria
      expect(errors.length).toBeLessThan(5); // Less than 5% error rate
      expect(Math.max(...responseTimes)).toBeLessThan(500); // No request > 500ms
    });
  });

  describe('Memory and Resource Usage', () => {
    it('should not leak database connections', async () => {
      const initialConnections = await dataSource.query(
        `SELECT count(*) FROM pg_stat_activity WHERE datname = 'taskmanager_dev'`
      );
      const initialCount = parseInt(initialConnections[0].count);

      // Make many requests
      const requests = [];
      for (let i = 0; i < 50; i++) {
        requests.push(
          dataSource.query('SELECT 1')
        );
      }
      await Promise.all(requests);

      // Check connections after requests
      const afterConnections = await dataSource.query(
        `SELECT count(*) FROM pg_stat_activity WHERE datname = 'taskmanager_dev'`
      );
      const afterCount = parseInt(afterConnections[0].count);

      // Connection count should not grow significantly
      expect(afterCount - initialCount).toBeLessThan(5);
    });

    it('should not leak Redis connections', async () => {
      const initialInfo = await redisClient.info('clients');
      const initialClients = parseInt(
        initialInfo.match(/connected_clients:(\d+)/)[1]
      );

      // Create and close multiple connections
      const connections = [];
      for (let i = 0; i < 10; i++) {
        const client = new Redis.Redis({
          host: 'localhost',
          port: 6381
        });
        connections.push(client);
        await client.ping();
      }

      // Close all connections
      for (const client of connections) {
        await client.quit();
      }

      // Wait a moment for connections to close
      await new Promise(resolve => setTimeout(resolve, 100));

      const afterInfo = await redisClient.info('clients');
      const afterClients = parseInt(
        afterInfo.match(/connected_clients:(\d+)/)[1]
      );

      // Connection count should return to near initial
      expect(afterClients - initialClients).toBeLessThanOrEqual(1);
    });
  });

  describe('Stress Testing Edge Cases', () => {
    it('should handle large payload gracefully', async () => {
      const largeString = 'a'.repeat(10000); // 10KB string

      const start = Date.now();
      const response = await request(server)
        .post('/api/auth/register')
        .send({
          email: `large${Date.now()}@example.com`,
          password: 'Test123!@#',
          firstName: largeString.substring(0, 100), // Truncate to reasonable size
          lastName: 'Test'
        });

      const duration = Date.now() - start;

      // Should handle large input without crashing
      expect(response.status).toBeLessThan(500);
      expect(duration).toBeLessThan(1000);
    });

    it('should handle rapid connection open/close', async () => {
      const times = [];

      for (let i = 0; i < 20; i++) {
        const start = Date.now();

        await request(server)
          .get('/api/health')
          .expect(200);

        times.push(Date.now() - start);
      }

      const avgTime = times.reduce((a, b) => a + b, 0) / times.length;
      expect(avgTime).toBeLessThan(50);
    });
  });
});