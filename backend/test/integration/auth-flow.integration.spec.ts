import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../../src/app.module';
import { DataSource } from 'typeorm';
import * as Redis from 'ioredis';

describe('Authentication Flow Integration Tests', () => {
  let app: INestApplication;
  let dataSource: DataSource;
  let redisClient: Redis.Redis;
  let server: any;

  // Test user data
  const testUser = {
    email: 'integration.test@example.com',
    password: 'Test123!@#',
    firstName: 'Integration',
    lastName: 'Test'
  };

  let accessToken: string;
  let refreshToken: string;
  let verificationToken: string;
  let resetToken: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
    server = app.getHttpServer();

    // Get database connection
    dataSource = moduleFixture.get(DataSource);

    // Setup Redis client
    redisClient = new Redis.Redis({
      host: 'localhost',
      port: 6381,
      db: 0
    });

    // Clean up before tests
    await cleanupTestData();
  });

  afterAll(async () => {
    await cleanupTestData();
    await redisClient.quit();
    await app.close();
  });

  async function cleanupTestData() {
    try {
      // Clean database
      await dataSource.query(
        `DELETE FROM user_management.users WHERE email = $1`,
        [testUser.email]
      );

      // Clean Redis - remove all test-related keys
      const keys = await redisClient.keys('taskmanager:*test*');
      if (keys.length > 0) {
        await redisClient.del(...keys);
      }
    } catch (error) {
      console.error('Cleanup error:', error);
    }
  }

  describe('1. Complete Registration Flow', () => {
    it('should register a new user successfully', async () => {
      const response = await request(server)
        .post('/api/auth/register')
        .send(testUser)
        .expect(201);

      expect(response.body).toMatchObject({
        success: true,
        message: expect.stringContaining('registered successfully')
      });

      expect(response.body.data).toMatchObject({
        user: {
          email: testUser.email,
          firstName: testUser.firstName,
          lastName: testUser.lastName,
          isEmailVerified: false
        }
      });

      // Extract verification token from response or email
      verificationToken = response.body.data.verificationToken;
    });

    it('should store user in database with hashed password', async () => {
      const result = await dataSource.query(
        `SELECT * FROM user_management.users WHERE email = $1`,
        [testUser.email]
      );

      expect(result).toHaveLength(1);
      const user = result[0];

      expect(user.email).toBe(testUser.email);
      expect(user.password).not.toBe(testUser.password); // Password should be hashed
      expect(user.password).toMatch(/^\$2[ayb]\$.{56}$/); // BCrypt hash pattern
      expect(user.is_email_verified).toBe(false);
    });

    it('should store verification token in Redis', async () => {
      const keys = await redisClient.keys('taskmanager:email-verification:*');
      expect(keys.length).toBeGreaterThan(0);

      // Check if token exists and has TTL
      const ttl = await redisClient.ttl(keys[0]);
      expect(ttl).toBeGreaterThan(0);
      expect(ttl).toBeLessThanOrEqual(900); // 15 minutes
    });

    it('should prevent duplicate registration', async () => {
      const response = await request(server)
        .post('/api/auth/register')
        .send(testUser)
        .expect(409);

      expect(response.body).toMatchObject({
        success: false,
        error: expect.objectContaining({
          code: 'USER_ALREADY_EXISTS'
        })
      });
    });
  });

  describe('2. Email Verification Flow', () => {
    it('should verify email with valid token', async () => {
      const response = await request(server)
        .post('/api/auth/verify-email')
        .send({ token: verificationToken })
        .expect(200);

      expect(response.body).toMatchObject({
        success: true,
        message: expect.stringContaining('verified successfully')
      });
    });

    it('should update user as verified in database', async () => {
      const result = await dataSource.query(
        `SELECT is_email_verified FROM user_management.users WHERE email = $1`,
        [testUser.email]
      );

      expect(result[0].is_email_verified).toBe(true);
    });

    it('should remove verification token from Redis', async () => {
      const keys = await redisClient.keys(`taskmanager:email-verification:${verificationToken}`);
      expect(keys).toHaveLength(0);
    });

    it('should reject invalid verification token', async () => {
      const response = await request(server)
        .post('/api/auth/verify-email')
        .send({ token: 'invalid-token' })
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    it('should not allow reusing verification token', async () => {
      const response = await request(server)
        .post('/api/auth/verify-email')
        .send({ token: verificationToken })
        .expect(400);

      expect(response.body.success).toBe(false);
    });
  });

  describe('3. Login Flow with JWT', () => {
    it('should login with correct credentials', async () => {
      const response = await request(server)
        .post('/api/auth/login')
        .send({
          email: testUser.email,
          password: testUser.password
        })
        .expect(200);

      expect(response.body).toMatchObject({
        success: true,
        data: {
          user: {
            email: testUser.email,
            firstName: testUser.firstName,
            lastName: testUser.lastName
          },
          tokens: {
            accessToken: expect.any(String),
            refreshToken: expect.any(String),
            expiresIn: 900 // 15 minutes
          }
        }
      });

      accessToken = response.body.data.tokens.accessToken;
      refreshToken = response.body.data.tokens.refreshToken;
    });

    it('should store refresh token in Redis', async () => {
      const decoded = JSON.parse(Buffer.from(refreshToken.split('.')[1], 'base64').toString());
      const keys = await redisClient.keys(`taskmanager:refresh-token:${decoded.userId}:*`);

      expect(keys.length).toBeGreaterThan(0);

      const ttl = await redisClient.ttl(keys[0]);
      expect(ttl).toBeGreaterThan(0);
      expect(ttl).toBeLessThanOrEqual(604800); // 7 days
    });

    it('should reject login with wrong password', async () => {
      const response = await request(server)
        .post('/api/auth/login')
        .send({
          email: testUser.email,
          password: 'WrongPassword123!'
        })
        .expect(401);

      expect(response.body).toMatchObject({
        success: false,
        error: expect.objectContaining({
          code: 'INVALID_CREDENTIALS'
        })
      });
    });

    it('should reject login for non-existent user', async () => {
      const response = await request(server)
        .post('/api/auth/login')
        .send({
          email: 'nonexistent@example.com',
          password: 'Test123!@#'
        })
        .expect(404);

      expect(response.body.success).toBe(false);
    });
  });

  describe('4. Protected Resource Access', () => {
    it('should access protected route with valid token', async () => {
      const response = await request(server)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(response.body).toMatchObject({
        success: true,
        data: {
          user: {
            email: testUser.email,
            firstName: testUser.firstName,
            lastName: testUser.lastName,
            isEmailVerified: true
          }
        }
      });
    });

    it('should reject access without token', async () => {
      const response = await request(server)
        .get('/api/auth/me')
        .expect(401);

      expect(response.body).toMatchObject({
        success: false,
        error: expect.objectContaining({
          code: 'UNAUTHORIZED'
        })
      });
    });

    it('should reject access with invalid token', async () => {
      const response = await request(server)
        .get('/api/auth/me')
        .set('Authorization', 'Bearer invalid.token.here')
        .expect(401);

      expect(response.body.success).toBe(false);
    });

    it('should reject access with expired token', async () => {
      // Create an expired token
      const expiredToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiIxMjM0NTY3ODkwIiwiaWF0IjoxNTE2MjM5MDIyLCJleHAiOjE1MTYyMzkwMjN9.4Adcj3UFYzPUVaVF43FmMab6RlaQD8A9V8wFzzht-KQ';

      const response = await request(server)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${expiredToken}`)
        .expect(401);

      expect(response.body.success).toBe(false);
    });
  });

  describe('5. Token Refresh Flow', () => {
    let newAccessToken: string;

    it('should refresh access token with valid refresh token', async () => {
      const response = await request(server)
        .post('/api/auth/refresh')
        .send({ refreshToken })
        .expect(200);

      expect(response.body).toMatchObject({
        success: true,
        data: {
          accessToken: expect.any(String),
          expiresIn: 900
        }
      });

      newAccessToken = response.body.data.accessToken;
      expect(newAccessToken).not.toBe(accessToken);
    });

    it('should access protected route with new access token', async () => {
      const response = await request(server)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${newAccessToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
    });

    it('should reject refresh with invalid refresh token', async () => {
      const response = await request(server)
        .post('/api/auth/refresh')
        .send({ refreshToken: 'invalid.refresh.token' })
        .expect(401);

      expect(response.body.success).toBe(false);
    });

    it('should reject refresh with blacklisted token', async () => {
      // First, logout to blacklist the token
      await request(server)
        .post('/api/auth/logout')
        .set('Authorization', `Bearer ${newAccessToken}`)
        .send({ refreshToken })
        .expect(200);

      // Try to refresh with blacklisted token
      const response = await request(server)
        .post('/api/auth/refresh')
        .send({ refreshToken })
        .expect(401);

      expect(response.body).toMatchObject({
        success: false,
        error: expect.objectContaining({
          code: 'TOKEN_BLACKLISTED'
        })
      });
    });
  });

  describe('6. Password Reset Flow', () => {
    beforeAll(async () => {
      // Re-login to get new tokens
      const loginResponse = await request(server)
        .post('/api/auth/login')
        .send({
          email: testUser.email,
          password: testUser.password
        });

      accessToken = loginResponse.body.data.tokens.accessToken;
      refreshToken = loginResponse.body.data.tokens.refreshToken;
    });

    it('should request password reset', async () => {
      const response = await request(server)
        .post('/api/auth/password-reset/request')
        .send({ email: testUser.email })
        .expect(200);

      expect(response.body).toMatchObject({
        success: true,
        message: expect.stringContaining('reset email sent')
      });

      // Extract reset token (in real scenario, this would come from email)
      resetToken = response.body.data?.resetToken || 'extracted-from-email';
    });

    it('should store reset token in Redis with TTL', async () => {
      const keys = await redisClient.keys('taskmanager:password-reset:*');
      expect(keys.length).toBeGreaterThan(0);

      const ttl = await redisClient.ttl(keys[0]);
      expect(ttl).toBeGreaterThan(0);
      expect(ttl).toBeLessThanOrEqual(900); // 15 minutes
    });

    it('should reset password with valid token', async () => {
      const newPassword = 'NewPassword123!@#';

      const response = await request(server)
        .post('/api/auth/password-reset/confirm')
        .send({
          token: resetToken,
          newPassword
        })
        .expect(200);

      expect(response.body).toMatchObject({
        success: true,
        message: expect.stringContaining('password reset successfully')
      });

      // Update test user password for future tests
      testUser.password = newPassword;
    });

    it('should login with new password', async () => {
      const response = await request(server)
        .post('/api/auth/login')
        .send({
          email: testUser.email,
          password: testUser.password
        })
        .expect(200);

      expect(response.body.success).toBe(true);
    });

    it('should not login with old password', async () => {
      const response = await request(server)
        .post('/api/auth/login')
        .send({
          email: testUser.email,
          password: 'Test123!@#' // Original password
        })
        .expect(401);

      expect(response.body.success).toBe(false);
    });

    it('should remove reset token from Redis after use', async () => {
      const keys = await redisClient.keys(`taskmanager:password-reset:${resetToken}`);
      expect(keys).toHaveLength(0);
    });

    it('should reject expired reset token', async () => {
      // This would require waiting for token to expire or mocking time
      const response = await request(server)
        .post('/api/auth/password-reset/confirm')
        .send({
          token: 'expired-token',
          newPassword: 'AnotherPassword123!@#'
        })
        .expect(400);

      expect(response.body.success).toBe(false);
    });
  });

  describe('7. Logout Flow', () => {
    let currentAccessToken: string;
    let currentRefreshToken: string;

    beforeAll(async () => {
      // Login to get fresh tokens
      const loginResponse = await request(server)
        .post('/api/auth/login')
        .send({
          email: testUser.email,
          password: testUser.password
        });

      currentAccessToken = loginResponse.body.data.tokens.accessToken;
      currentRefreshToken = loginResponse.body.data.tokens.refreshToken;
    });

    it('should logout successfully', async () => {
      const response = await request(server)
        .post('/api/auth/logout')
        .set('Authorization', `Bearer ${currentAccessToken}`)
        .send({ refreshToken: currentRefreshToken })
        .expect(200);

      expect(response.body).toMatchObject({
        success: true,
        message: expect.stringContaining('logged out successfully')
      });
    });

    it('should blacklist refresh token in Redis', async () => {
      const keys = await redisClient.keys('taskmanager:blacklist:*');
      expect(keys.length).toBeGreaterThan(0);

      const blacklisted = await redisClient.get(keys[0]);
      expect(blacklisted).toBeTruthy();
    });

    it('should not allow refresh with blacklisted token', async () => {
      const response = await request(server)
        .post('/api/auth/refresh')
        .send({ refreshToken: currentRefreshToken })
        .expect(401);

      expect(response.body).toMatchObject({
        success: false,
        error: expect.objectContaining({
          code: 'TOKEN_BLACKLISTED'
        })
      });
    });

    it('should still allow access with valid access token until expiry', async () => {
      const response = await request(server)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${currentAccessToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
    });
  });

  describe('8. Multi-Device Login', () => {
    let device1AccessToken: string;
    let device1RefreshToken: string;
    let device2AccessToken: string;
    let device2RefreshToken: string;

    it('should login from device 1', async () => {
      const response = await request(server)
        .post('/api/auth/login')
        .send({
          email: testUser.email,
          password: testUser.password
        })
        .set('User-Agent', 'Device1/1.0')
        .expect(200);

      device1AccessToken = response.body.data.tokens.accessToken;
      device1RefreshToken = response.body.data.tokens.refreshToken;

      expect(device1AccessToken).toBeTruthy();
      expect(device1RefreshToken).toBeTruthy();
    });

    it('should login from device 2', async () => {
      const response = await request(server)
        .post('/api/auth/login')
        .send({
          email: testUser.email,
          password: testUser.password
        })
        .set('User-Agent', 'Device2/1.0')
        .expect(200);

      device2AccessToken = response.body.data.tokens.accessToken;
      device2RefreshToken = response.body.data.tokens.refreshToken;

      expect(device2AccessToken).toBeTruthy();
      expect(device2RefreshToken).toBeTruthy();
      expect(device2AccessToken).not.toBe(device1AccessToken);
      expect(device2RefreshToken).not.toBe(device1RefreshToken);
    });

    it('should allow both devices to access protected resources', async () => {
      // Device 1
      const response1 = await request(server)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${device1AccessToken}`)
        .expect(200);

      expect(response1.body.success).toBe(true);

      // Device 2
      const response2 = await request(server)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${device2AccessToken}`)
        .expect(200);

      expect(response2.body.success).toBe(true);
    });

    it('should logout device 1 without affecting device 2', async () => {
      // Logout device 1
      await request(server)
        .post('/api/auth/logout')
        .set('Authorization', `Bearer ${device1AccessToken}`)
        .send({ refreshToken: device1RefreshToken })
        .expect(200);

      // Device 1 refresh should fail
      const response1 = await request(server)
        .post('/api/auth/refresh')
        .send({ refreshToken: device1RefreshToken })
        .expect(401);

      expect(response1.body.success).toBe(false);

      // Device 2 refresh should still work
      const response2 = await request(server)
        .post('/api/auth/refresh')
        .send({ refreshToken: device2RefreshToken })
        .expect(200);

      expect(response2.body.success).toBe(true);
    });

    it('should track multiple refresh tokens per user in Redis', async () => {
      const keys = await redisClient.keys('taskmanager:refresh-token:*');
      const userTokens = keys.filter(key => key.includes(testUser.email));

      expect(userTokens.length).toBeGreaterThanOrEqual(1);
    });
  });

  describe('9. Rate Limiting', () => {
    it('should rate limit login attempts', async () => {
      const attempts = [];

      // Make multiple rapid login attempts
      for (let i = 0; i < 6; i++) {
        attempts.push(
          request(server)
            .post('/api/auth/login')
            .send({
              email: 'ratelimit@example.com',
              password: 'wrong'
            })
        );
      }

      const responses = await Promise.all(attempts);
      const tooManyRequests = responses.filter(r => r.status === 429);

      expect(tooManyRequests.length).toBeGreaterThan(0);
    });

    it('should rate limit registration attempts', async () => {
      const attempts = [];

      // Make multiple rapid registration attempts
      for (let i = 0; i < 11; i++) {
        attempts.push(
          request(server)
            .post('/api/auth/register')
            .send({
              email: `ratelimit${i}@example.com`,
              password: 'Test123!@#',
              firstName: 'Rate',
              lastName: 'Limit'
            })
        );
      }

      const responses = await Promise.all(attempts);
      const tooManyRequests = responses.filter(r => r.status === 429);

      expect(tooManyRequests.length).toBeGreaterThan(0);
    });
  });

  describe('10. Security Validations', () => {
    it('should validate email format', async () => {
      const response = await request(server)
        .post('/api/auth/register')
        .send({
          email: 'invalid-email',
          password: 'Test123!@#',
          firstName: 'Test',
          lastName: 'User'
        })
        .expect(400);

      expect(response.body).toMatchObject({
        success: false,
        error: expect.objectContaining({
          message: expect.stringContaining('email')
        })
      });
    });

    it('should enforce password complexity', async () => {
      const weakPasswords = [
        'short',           // Too short
        'nouppercase123!', // No uppercase
        'NOLOWERCASE123!', // No lowercase
        'NoNumbers!',      // No numbers
        'NoSpecial123',    // No special characters
      ];

      for (const password of weakPasswords) {
        const response = await request(server)
          .post('/api/auth/register')
          .send({
            email: 'security@example.com',
            password,
            firstName: 'Security',
            lastName: 'Test'
          })
          .expect(400);

        expect(response.body.success).toBe(false);
        expect(response.body.error.message).toMatch(/password/i);
      }
    });

    it('should sanitize input to prevent injection', async () => {
      const response = await request(server)
        .post('/api/auth/register')
        .send({
          email: 'test@example.com',
          password: 'Test123!@#',
          firstName: '<script>alert("XSS")</script>',
          lastName: "'; DROP TABLE users; --"
        })
        .expect(201);

      // Check that data is properly escaped in database
      const result = await dataSource.query(
        `SELECT first_name, last_name FROM user_management.users WHERE email = $1`,
        ['test@example.com']
      );

      expect(result[0].first_name).toBe('<script>alert("XSS")</script>');
      expect(result[0].last_name).toBe("'; DROP TABLE users; --");
    });

    it('should prevent timing attacks on login', async () => {
      const timings = [];

      // Test with existing user
      const start1 = Date.now();
      await request(server)
        .post('/api/auth/login')
        .send({
          email: testUser.email,
          password: 'wrongpassword'
        });
      timings.push(Date.now() - start1);

      // Test with non-existing user
      const start2 = Date.now();
      await request(server)
        .post('/api/auth/login')
        .send({
          email: 'nonexistent@example.com',
          password: 'wrongpassword'
        });
      timings.push(Date.now() - start2);

      // Timing difference should be minimal (< 100ms)
      const difference = Math.abs(timings[0] - timings[1]);
      expect(difference).toBeLessThan(100);
    });
  });
});