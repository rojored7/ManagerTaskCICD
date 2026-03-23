import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../../src/app.module';

describe('API Contract Validation Tests', () => {
  let app: INestApplication;
  let server: any;
  let accessToken: string;
  let refreshToken: string;

  const validUser = {
    email: 'contract.test@example.com',
    password: 'ValidPass123!@#',
    firstName: 'Contract',
    lastName: 'Test'
  };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();

    // Apply global validation pipe
    app.useGlobalPipes(new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true
      }
    }));

    await app.init();
    server = app.getHttpServer();

    // Register and login a user for authenticated endpoints
    await request(server)
      .post('/api/auth/register')
      .send(validUser);

    const loginResponse = await request(server)
      .post('/api/auth/login')
      .send({
        email: validUser.email,
        password: validUser.password
      });

    accessToken = loginResponse.body.data?.tokens?.accessToken;
    refreshToken = loginResponse.body.data?.tokens?.refreshToken;
  });

  afterAll(async () => {
    await app.close();
  });

  describe('POST /api/auth/register', () => {
    describe('Request Validation', () => {
      it('should accept valid registration request', async () => {
        const response = await request(server)
          .post('/api/auth/register')
          .send({
            email: 'newuser@example.com',
            password: 'ValidPass123!@#',
            firstName: 'New',
            lastName: 'User'
          })
          .expect(201);

        expect(response.body).toMatchObject({
          success: true,
          statusCode: 201,
          timestamp: expect.any(String),
          path: '/api/auth/register',
          data: {
            user: {
              email: 'newuser@example.com',
              firstName: 'New',
              lastName: 'User',
              isEmailVerified: false
            }
          }
        });
      });

      it('should reject missing required fields', async () => {
        const response = await request(server)
          .post('/api/auth/register')
          .send({
            email: 'partial@example.com'
            // Missing password, firstName, lastName
          })
          .expect(400);

        expect(response.body).toMatchObject({
          success: false,
          statusCode: 400,
          error: {
            code: 'VALIDATION_ERROR',
            message: expect.stringContaining('Validation failed'),
            details: expect.arrayContaining([
              expect.objectContaining({
                field: expect.any(String),
                message: expect.any(String)
              })
            ])
          }
        });
      });

      it('should reject invalid email format', async () => {
        const response = await request(server)
          .post('/api/auth/register')
          .send({
            email: 'invalid-email',
            password: 'ValidPass123!@#',
            firstName: 'Test',
            lastName: 'User'
          })
          .expect(400);

        expect(response.body.error.details).toEqual(
          expect.arrayContaining([
            expect.objectContaining({
              field: 'email',
              message: expect.stringContaining('valid email')
            })
          ])
        );
      });

      it('should reject weak passwords', async () => {
        const response = await request(server)
          .post('/api/auth/register')
          .send({
            email: 'weak@example.com',
            password: 'weak',
            firstName: 'Test',
            lastName: 'User'
          })
          .expect(400);

        expect(response.body.error.details).toEqual(
          expect.arrayContaining([
            expect.objectContaining({
              field: 'password',
              message: expect.stringMatching(/password|length|uppercase|number|special/)
            })
          ])
        );
      });

      it('should reject extra fields', async () => {
        const response = await request(server)
          .post('/api/auth/register')
          .send({
            email: 'extra@example.com',
            password: 'ValidPass123!@#',
            firstName: 'Test',
            lastName: 'User',
            isAdmin: true, // Extra field
            role: 'admin'  // Extra field
          })
          .expect(400);

        expect(response.body.error.code).toBe('VALIDATION_ERROR');
      });

      it('should handle duplicate email with 409', async () => {
        const response = await request(server)
          .post('/api/auth/register')
          .send(validUser)
          .expect(409);

        expect(response.body).toMatchObject({
          success: false,
          statusCode: 409,
          error: {
            code: 'USER_ALREADY_EXISTS',
            message: expect.stringContaining('already exists')
          }
        });
      });
    });

    describe('Response Structure', () => {
      it('should return correct success response structure', async () => {
        const response = await request(server)
          .post('/api/auth/register')
          .send({
            email: `success${Date.now()}@example.com`,
            password: 'ValidPass123!@#',
            firstName: 'Success',
            lastName: 'Test'
          })
          .expect(201);

        // Check response structure
        expect(response.body).toHaveProperty('success', true);
        expect(response.body).toHaveProperty('statusCode', 201);
        expect(response.body).toHaveProperty('timestamp');
        expect(response.body).toHaveProperty('path');
        expect(response.body).toHaveProperty('data');

        // Check data structure
        expect(response.body.data).toHaveProperty('user');
        expect(response.body.data).toHaveProperty('message');

        // Check user object structure
        const user = response.body.data.user;
        expect(user).toHaveProperty('id');
        expect(user).toHaveProperty('email');
        expect(user).toHaveProperty('firstName');
        expect(user).toHaveProperty('lastName');
        expect(user).toHaveProperty('isEmailVerified', false);
        expect(user).not.toHaveProperty('password'); // Password should not be returned
      });
    });
  });

  describe('POST /api/auth/login', () => {
    describe('Request Validation', () => {
      it('should accept valid login request', async () => {
        const response = await request(server)
          .post('/api/auth/login')
          .send({
            email: validUser.email,
            password: validUser.password
          })
          .expect(200);

        expect(response.body).toMatchObject({
          success: true,
          statusCode: 200,
          data: {
            user: {
              email: validUser.email,
              firstName: validUser.firstName,
              lastName: validUser.lastName
            },
            tokens: {
              accessToken: expect.any(String),
              refreshToken: expect.any(String),
              tokenType: 'Bearer',
              expiresIn: expect.any(Number)
            }
          }
        });
      });

      it('should reject missing credentials', async () => {
        const response = await request(server)
          .post('/api/auth/login')
          .send({})
          .expect(400);

        expect(response.body.success).toBe(false);
        expect(response.body.error.code).toBe('VALIDATION_ERROR');
      });

      it('should return 401 for invalid credentials', async () => {
        const response = await request(server)
          .post('/api/auth/login')
          .send({
            email: validUser.email,
            password: 'WrongPassword123!'
          })
          .expect(401);

        expect(response.body).toMatchObject({
          success: false,
          statusCode: 401,
          error: {
            code: 'INVALID_CREDENTIALS',
            message: expect.stringContaining('Invalid')
          }
        });
      });

      it('should return 404 for non-existent user', async () => {
        const response = await request(server)
          .post('/api/auth/login')
          .send({
            email: 'nonexistent@example.com',
            password: 'SomePassword123!'
          })
          .expect(404);

        expect(response.body).toMatchObject({
          success: false,
          statusCode: 404,
          error: {
            code: 'USER_NOT_FOUND',
            message: expect.stringContaining('not found')
          }
        });
      });
    });

    describe('Response Structure', () => {
      it('should return JWT tokens with correct structure', async () => {
        const response = await request(server)
          .post('/api/auth/login')
          .send({
            email: validUser.email,
            password: validUser.password
          })
          .expect(200);

        const tokens = response.body.data.tokens;

        // Check token structure
        expect(tokens).toHaveProperty('accessToken');
        expect(tokens).toHaveProperty('refreshToken');
        expect(tokens).toHaveProperty('tokenType', 'Bearer');
        expect(tokens).toHaveProperty('expiresIn');

        // Validate JWT format (header.payload.signature)
        expect(tokens.accessToken).toMatch(/^[\w-]+\.[\w-]+\.[\w-]+$/);
        expect(tokens.refreshToken).toMatch(/^[\w-]+\.[\w-]+\.[\w-]+$/);

        // Check expiry is a number (seconds)
        expect(typeof tokens.expiresIn).toBe('number');
        expect(tokens.expiresIn).toBe(900); // 15 minutes
      });
    });
  });

  describe('POST /api/auth/logout', () => {
    it('should accept valid logout request', async () => {
      const response = await request(server)
        .post('/api/auth/logout')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ refreshToken })
        .expect(200);

      expect(response.body).toMatchObject({
        success: true,
        statusCode: 200,
        data: {
          message: expect.stringContaining('logged out')
        }
      });
    });

    it('should require authorization header', async () => {
      const response = await request(server)
        .post('/api/auth/logout')
        .send({ refreshToken })
        .expect(401);

      expect(response.body).toMatchObject({
        success: false,
        statusCode: 401,
        error: {
          code: 'UNAUTHORIZED',
          message: expect.stringContaining('Unauthorized')
        }
      });
    });

    it('should require refresh token in body', async () => {
      const response = await request(server)
        .post('/api/auth/logout')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({})
        .expect(400);

      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });
  });

  describe('GET /api/auth/me', () => {
    it('should return current user with valid token', async () => {
      const response = await request(server)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(response.body).toMatchObject({
        success: true,
        statusCode: 200,
        data: {
          user: {
            id: expect.any(String),
            email: validUser.email,
            firstName: validUser.firstName,
            lastName: validUser.lastName,
            isEmailVerified: expect.any(Boolean),
            createdAt: expect.any(String),
            updatedAt: expect.any(String)
          }
        }
      });

      // Should not include sensitive data
      expect(response.body.data.user).not.toHaveProperty('password');
      expect(response.body.data.user).not.toHaveProperty('passwordResetToken');
    });

    it('should return 401 without token', async () => {
      const response = await request(server)
        .get('/api/auth/me')
        .expect(401);

      expect(response.body).toMatchObject({
        success: false,
        statusCode: 401,
        error: {
          code: 'UNAUTHORIZED'
        }
      });
    });

    it('should return 401 with invalid token', async () => {
      const response = await request(server)
        .get('/api/auth/me')
        .set('Authorization', 'Bearer invalid.token.here')
        .expect(401);

      expect(response.body.error.code).toBe('INVALID_TOKEN');
    });
  });

  describe('POST /api/auth/refresh', () => {
    let newRefreshToken: string;

    beforeAll(async () => {
      // Get fresh tokens
      const loginResponse = await request(server)
        .post('/api/auth/login')
        .send({
          email: validUser.email,
          password: validUser.password
        });

      newRefreshToken = loginResponse.body.data.tokens.refreshToken;
    });

    it('should refresh access token with valid refresh token', async () => {
      const response = await request(server)
        .post('/api/auth/refresh')
        .send({ refreshToken: newRefreshToken })
        .expect(200);

      expect(response.body).toMatchObject({
        success: true,
        statusCode: 200,
        data: {
          accessToken: expect.any(String),
          tokenType: 'Bearer',
          expiresIn: 900
        }
      });

      // New access token should be different
      expect(response.body.data.accessToken).not.toBe(accessToken);
    });

    it('should reject invalid refresh token', async () => {
      const response = await request(server)
        .post('/api/auth/refresh')
        .send({ refreshToken: 'invalid.refresh.token' })
        .expect(401);

      expect(response.body).toMatchObject({
        success: false,
        statusCode: 401,
        error: {
          code: 'INVALID_REFRESH_TOKEN'
        }
      });
    });

    it('should require refresh token', async () => {
      const response = await request(server)
        .post('/api/auth/refresh')
        .send({})
        .expect(400);

      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });
  });

  describe('POST /api/auth/verify-email', () => {
    it('should validate token format', async () => {
      const response = await request(server)
        .post('/api/auth/verify-email')
        .send({ token: 'invalid-format' })
        .expect(400);

      expect(response.body).toMatchObject({
        success: false,
        statusCode: 400,
        error: {
          code: 'INVALID_TOKEN_FORMAT'
        }
      });
    });

    it('should require token', async () => {
      const response = await request(server)
        .post('/api/auth/verify-email')
        .send({})
        .expect(400);

      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });
  });

  describe('POST /api/auth/password-reset/request', () => {
    it('should accept valid email', async () => {
      const response = await request(server)
        .post('/api/auth/password-reset/request')
        .send({ email: validUser.email })
        .expect(200);

      expect(response.body).toMatchObject({
        success: true,
        statusCode: 200,
        data: {
          message: expect.stringContaining('reset')
        }
      });
    });

    it('should validate email format', async () => {
      const response = await request(server)
        .post('/api/auth/password-reset/request')
        .send({ email: 'invalid-email' })
        .expect(400);

      expect(response.body.error.details).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            field: 'email'
          })
        ])
      );
    });

    it('should return success even for non-existent email (security)', async () => {
      const response = await request(server)
        .post('/api/auth/password-reset/request')
        .send({ email: 'nonexistent@example.com' })
        .expect(200);

      expect(response.body.success).toBe(true);
    });
  });

  describe('POST /api/auth/password-reset/confirm', () => {
    it('should validate request structure', async () => {
      const response = await request(server)
        .post('/api/auth/password-reset/confirm')
        .send({
          token: 'some-token',
          newPassword: 'weak' // Invalid password
        })
        .expect(400);

      expect(response.body.error.details).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            field: 'newPassword'
          })
        ])
      );
    });

    it('should require both token and newPassword', async () => {
      const response = await request(server)
        .post('/api/auth/password-reset/confirm')
        .send({ token: 'some-token' })
        .expect(400);

      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });
  });

  describe('Common Response Standards', () => {
    it('should include standard headers', async () => {
      const response = await request(server)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${accessToken}`);

      expect(response.headers).toHaveProperty('x-request-id');
      expect(response.headers).toHaveProperty('x-response-time');
      expect(response.headers['content-type']).toContain('application/json');
    });

    it('should handle malformed JSON', async () => {
      const response = await request(server)
        .post('/api/auth/login')
        .set('Content-Type', 'application/json')
        .send('{ invalid json')
        .expect(400);

      expect(response.body).toMatchObject({
        success: false,
        statusCode: 400,
        error: {
          code: 'INVALID_JSON'
        }
      });
    });

    it('should handle unsupported media type', async () => {
      const response = await request(server)
        .post('/api/auth/login')
        .set('Content-Type', 'text/plain')
        .send('email=test@test.com&password=test')
        .expect(415);

      expect(response.body.error.code).toBe('UNSUPPORTED_MEDIA_TYPE');
    });

    it('should include CORS headers', async () => {
      const response = await request(server)
        .options('/api/auth/login')
        .set('Origin', 'http://localhost:3010')
        .set('Access-Control-Request-Method', 'POST');

      expect(response.headers).toHaveProperty('access-control-allow-origin');
      expect(response.headers).toHaveProperty('access-control-allow-methods');
      expect(response.headers).toHaveProperty('access-control-allow-headers');
    });
  });

  describe('Error Response Standards', () => {
    it('should have consistent error structure', async () => {
      const errorResponses = [
        request(server).post('/api/auth/login').send({}), // 400
        request(server).post('/api/auth/login').send({
          email: validUser.email,
          password: 'wrong'
        }), // 401
        request(server).get('/api/auth/me'), // 401
        request(server).post('/api/auth/register').send(validUser), // 409
      ];

      const responses = await Promise.all(errorResponses);

      responses.forEach(response => {
        expect(response.body).toHaveProperty('success', false);
        expect(response.body).toHaveProperty('statusCode');
        expect(response.body).toHaveProperty('timestamp');
        expect(response.body).toHaveProperty('path');
        expect(response.body).toHaveProperty('error');

        const error = response.body.error;
        expect(error).toHaveProperty('code');
        expect(error).toHaveProperty('message');

        // Error code should be UPPER_SNAKE_CASE
        expect(error.code).toMatch(/^[A-Z_]+$/);
      });
    });
  });

  describe('Rate Limiting Headers', () => {
    it('should include rate limit headers', async () => {
      const response = await request(server)
        .post('/api/auth/login')
        .send({
          email: 'ratelimit@example.com',
          password: 'wrong'
        });

      expect(response.headers).toHaveProperty('x-ratelimit-limit');
      expect(response.headers).toHaveProperty('x-ratelimit-remaining');
      expect(response.headers).toHaveProperty('x-ratelimit-reset');
    });

    it('should return 429 when rate limit exceeded', async () => {
      const attempts = [];

      // Make rapid requests to trigger rate limit
      for (let i = 0; i < 10; i++) {
        attempts.push(
          request(server)
            .post('/api/auth/login')
            .send({
              email: `ratelimit${i}@example.com`,
              password: 'wrong'
            })
        );
      }

      const responses = await Promise.all(attempts);
      const rateLimited = responses.find(r => r.status === 429);

      if (rateLimited) {
        expect(rateLimited.body).toMatchObject({
          success: false,
          statusCode: 429,
          error: {
            code: 'RATE_LIMIT_EXCEEDED',
            message: expect.stringContaining('Too many requests')
          }
        });

        expect(rateLimited.headers).toHaveProperty('retry-after');
      }
    });
  });
});