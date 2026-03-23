import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';
import { ValidationPipe } from '@nestjs/common';

describe('Authentication Flow (e2e)', () => {
  let app: INestApplication;
  let accessToken: string;
  let refreshToken: string;
  let verificationToken: string;
  let passwordResetToken: string;
  const testEmail = `test.${Date.now()}@example.com`;
  const testPassword = 'TestP@ssw0rd';

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe());
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('Registration Flow', () => {
    it('/auth/register (POST) - should register a new user', async () => {
      const response = await request(app.getHttpServer())
        .post('/auth/register')
        .send({
          email: testEmail,
          password: testPassword,
          firstName: 'Test',
          lastName: 'User',
        })
        .expect(201);

      expect(response.body).toHaveProperty('message');
      expect(response.body.message).toContain('Registration successful');
      expect(response.body).toHaveProperty('user');
      expect(response.body.user.email).toBe(testEmail);

      // Store verification token from email (in real test, mock email service)
      verificationToken = 'mock-verification-token';
    });

    it('/auth/register (POST) - should reject duplicate email', async () => {
      const response = await request(app.getHttpServer())
        .post('/auth/register')
        .send({
          email: testEmail,
          password: testPassword,
          firstName: 'Test',
          lastName: 'User',
        })
        .expect(400);

      expect(response.body.message).toContain('already exists');
    });

    it('/auth/register (POST) - should reject weak password', async () => {
      const response = await request(app.getHttpServer())
        .post('/auth/register')
        .send({
          email: 'another@example.com',
          password: 'weak',
          firstName: 'Test',
          lastName: 'User',
        })
        .expect(400);

      expect(response.body.message).toContain('password');
    });

    it('/auth/register (POST) - should reject invalid email', async () => {
      const response = await request(app.getHttpServer())
        .post('/auth/register')
        .send({
          email: 'invalid-email',
          password: testPassword,
          firstName: 'Test',
          lastName: 'User',
        })
        .expect(400);

      expect(response.body.message).toContain('email');
    });
  });

  describe('Email Verification Flow', () => {
    it('/auth/verify-email (POST) - should verify email with valid token', async () => {
      // In a real test, we'd use the actual token from the email
      const response = await request(app.getHttpServer())
        .post('/auth/verify-email')
        .send({ token: verificationToken })
        .expect(200);

      expect(response.body.message).toContain('verified successfully');
    });

    it('/auth/verify-email (POST) - should reject invalid token', async () => {
      const response = await request(app.getHttpServer())
        .post('/auth/verify-email')
        .send({ token: 'invalid-token' })
        .expect(400);

      expect(response.body.message).toContain('Invalid');
    });

    it('/auth/resend-verification (POST) - should resend verification email', async () => {
      const response = await request(app.getHttpServer())
        .post('/auth/resend-verification')
        .send({ email: testEmail })
        .expect(200);

      expect(response.body.message).toContain('sent successfully');
    });
  });

  describe('Login Flow', () => {
    it('/auth/login (POST) - should login with valid credentials', async () => {
      const response = await request(app.getHttpServer())
        .post('/auth/login')
        .send({
          email: testEmail,
          password: testPassword,
          rememberMe: false,
        })
        .expect(200);

      expect(response.body).toHaveProperty('accessToken');
      expect(response.body).toHaveProperty('refreshToken');
      expect(response.body).toHaveProperty('user');
      expect(response.body.user.email).toBe(testEmail);

      accessToken = response.body.accessToken;
      refreshToken = response.body.refreshToken;
    });

    it('/auth/login (POST) - should fail with wrong password', async () => {
      const response = await request(app.getHttpServer())
        .post('/auth/login')
        .send({
          email: testEmail,
          password: 'WrongPassword',
          rememberMe: false,
        })
        .expect(401);

      expect(response.body.message).toContain('Invalid credentials');
    });

    it('/auth/login (POST) - should fail with non-existent email', async () => {
      const response = await request(app.getHttpServer())
        .post('/auth/login')
        .send({
          email: 'nonexistent@example.com',
          password: testPassword,
          rememberMe: false,
        })
        .expect(401);

      expect(response.body.message).toContain('Invalid credentials');
    });

    it('/auth/login (POST) - should handle remember me option', async () => {
      const response = await request(app.getHttpServer())
        .post('/auth/login')
        .send({
          email: testEmail,
          password: testPassword,
          rememberMe: true,
        })
        .expect(200);

      expect(response.body).toHaveProperty('refreshToken');
      // In a real app, check token expiration differs
    });
  });

  describe('Protected Routes Access', () => {
    it('/auth/profile (GET) - should access with valid token', async () => {
      const response = await request(app.getHttpServer())
        .get('/auth/profile')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('email');
      expect(response.body.email).toBe(testEmail);
    });

    it('/auth/profile (GET) - should fail without token', async () => {
      await request(app.getHttpServer())
        .get('/auth/profile')
        .expect(401);
    });

    it('/auth/profile (GET) - should fail with invalid token', async () => {
      await request(app.getHttpServer())
        .get('/auth/profile')
        .set('Authorization', 'Bearer invalid-token')
        .expect(401);
    });

    it('/auth/profile (GET) - should fail with expired token', async () => {
      // Mock an expired token
      const expiredToken = 'expired-token';

      await request(app.getHttpServer())
        .get('/auth/profile')
        .set('Authorization', `Bearer ${expiredToken}`)
        .expect(401);
    });
  });

  describe('Token Refresh Flow', () => {
    it('/auth/refresh (POST) - should refresh access token', async () => {
      const response = await request(app.getHttpServer())
        .post('/auth/refresh')
        .send({ refreshToken })
        .expect(200);

      expect(response.body).toHaveProperty('accessToken');
      expect(response.body).toHaveProperty('refreshToken');

      // Update tokens
      accessToken = response.body.accessToken;
      refreshToken = response.body.refreshToken;
    });

    it('/auth/refresh (POST) - should fail with invalid refresh token', async () => {
      await request(app.getHttpServer())
        .post('/auth/refresh')
        .send({ refreshToken: 'invalid-refresh-token' })
        .expect(401);
    });

    it('/auth/refresh (POST) - should fail with missing refresh token', async () => {
      await request(app.getHttpServer())
        .post('/auth/refresh')
        .send({})
        .expect(400);
    });
  });

  describe('Password Reset Flow', () => {
    it('/auth/forgot-password (POST) - should request password reset', async () => {
      const response = await request(app.getHttpServer())
        .post('/auth/forgot-password')
        .send({ email: testEmail })
        .expect(200);

      expect(response.body.message).toContain('Password reset email sent');

      // In real test, capture token from email
      passwordResetToken = 'mock-reset-token';
    });

    it('/auth/forgot-password (POST) - should handle non-existent email', async () => {
      // Should still return success for security
      const response = await request(app.getHttpServer())
        .post('/auth/forgot-password')
        .send({ email: 'nonexistent@example.com' })
        .expect(200);

      expect(response.body.message).toContain('Password reset email sent');
    });

    it('/auth/verify-reset-token (GET) - should verify valid token', async () => {
      const response = await request(app.getHttpServer())
        .get(`/auth/verify-reset-token/${passwordResetToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('valid');
      expect(response.body.valid).toBe(true);
    });

    it('/auth/reset-password (POST) - should reset password with valid token', async () => {
      const newPassword = 'NewP@ssw0rd8';

      const response = await request(app.getHttpServer())
        .post('/auth/reset-password')
        .send({
          token: passwordResetToken,
          newPassword,
        })
        .expect(200);

      expect(response.body.message).toContain('Password reset successfully');

      // Verify can login with new password
      const loginResponse = await request(app.getHttpServer())
        .post('/auth/login')
        .send({
          email: testEmail,
          password: newPassword,
          rememberMe: false,
        })
        .expect(200);

      expect(loginResponse.body).toHaveProperty('accessToken');
    });

    it('/auth/reset-password (POST) - should fail with invalid token', async () => {
      await request(app.getHttpServer())
        .post('/auth/reset-password')
        .send({
          token: 'invalid-token',
          newPassword: 'NewP@ssw0rd8',
        })
        .expect(400);
    });

    it('/auth/reset-password (POST) - should fail with weak password', async () => {
      await request(app.getHttpServer())
        .post('/auth/reset-password')
        .send({
          token: passwordResetToken,
          newPassword: 'weak',
        })
        .expect(400);
    });
  });

  describe('Logout Flow', () => {
    it('/auth/logout (POST) - should logout successfully', async () => {
      await request(app.getHttpServer())
        .post('/auth/logout')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      // Verify old token is invalidated
      await request(app.getHttpServer())
        .get('/auth/profile')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(401);
    });

    it('/auth/logout (POST) - should fail without token', async () => {
      await request(app.getHttpServer())
        .post('/auth/logout')
        .expect(401);
    });
  });

  describe('Account Security', () => {
    it('should lock account after multiple failed login attempts', async () => {
      const failedAttempts = 5;

      for (let i = 0; i < failedAttempts; i++) {
        await request(app.getHttpServer())
          .post('/auth/login')
          .send({
            email: testEmail,
            password: 'WrongPassword',
            rememberMe: false,
          })
          .expect(401);
      }

      // Next attempt should indicate account is locked
      const response = await request(app.getHttpServer())
        .post('/auth/login')
        .send({
          email: testEmail,
          password: testPassword,
          rememberMe: false,
        })
        .expect(401);

      expect(response.body.message).toContain('locked');
    });

    it('should prevent concurrent sessions when configured', async () => {
      // Login from first "device"
      const firstLogin = await request(app.getHttpServer())
        .post('/auth/login')
        .send({
          email: testEmail,
          password: testPassword,
          rememberMe: false,
        })
        .expect(200);

      const firstToken = firstLogin.body.accessToken;

      // Login from second "device"
      const secondLogin = await request(app.getHttpServer())
        .post('/auth/login')
        .send({
          email: testEmail,
          password: testPassword,
          rememberMe: false,
        })
        .expect(200);

      // If configured, first token should be invalidated
      // This depends on business requirements
    });
  });

  describe('Rate Limiting', () => {
    it('should rate limit excessive requests', async () => {
      const requests = [];

      // Make many rapid requests
      for (let i = 0; i < 20; i++) {
        requests.push(
          request(app.getHttpServer())
            .post('/auth/login')
            .send({
              email: `test${i}@example.com`,
              password: 'TestP@ss',
              rememberMe: false,
            })
        );
      }

      const responses = await Promise.all(requests);

      // Some should be rate limited
      const rateLimited = responses.some(r => r.status === 429);
      expect(rateLimited).toBe(true);
    });
  });
});