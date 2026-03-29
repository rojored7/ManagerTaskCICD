/* eslint-disable */
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../../src/app.module';
import { DataSource } from 'typeorm';
import type {
  ApiResponse,
  RegisterResponseDto,
  LoginResponseDto,
  CreateTaskResponse,
} from '../types/api-responses';

/**
 * Debug Authentication Integration Test
 * Tests authentication flow to debug integration test failures
 */
describe('Auth Debug Integration', () => {
  let app: INestApplication;
  let dataSource: DataSource;
  const testEmail = `debug.test.${Date.now()}@example.com`;

  beforeAll(async () => {
    console.log('🔧 Setting up test application...');

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();

    // Apply global pipes
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );

    await app.init();
    dataSource = app.get(DataSource);

    console.log('✅ Test application initialized');
    console.log(`📧 Test email: ${testEmail}`);
  });

  afterAll(async () => {
    // Clean up
    try {
      await dataSource.query('DELETE FROM users WHERE email = $1', [testEmail]);
    } catch (e) {
      console.error('Cleanup error:', e);
    }
    await app.close();
  });

  it('should register a new user', async () => {
    console.log('\n📝 Testing registration...');

    const response = (await request(app.getHttpServer())
      .post('/api/auth/register')
      .send({
        email: testEmail,
        password: 'Test1234!',
        firstName: 'Debug',
        lastName: 'Test',
      })) as unknown as ApiResponse<RegisterResponseDto>;

    console.log(`Status: ${response.status}`);
    console.log(`Body:`, JSON.stringify(response.body, null, 2));

    expect(response.status).toBe(201);
    expect(response.body.id).toBeDefined();
    expect(response.body.email).toBe(testEmail);
  });

  it('should login and return access token', async () => {
    console.log('\n🔐 Testing login...');

    // First register
    await request(app.getHttpServer()).post('/api/auth/register').send({
      email: testEmail,
      password: 'Test1234!',
      firstName: 'Debug',
      lastName: 'Test',
    });

    // Then login
    const response = (await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({
        email: testEmail,
        password: 'Test1234!',
      })) as unknown as ApiResponse<LoginResponseDto>;

    console.log(`Status: ${response.status}`);
    console.log(`Body:`, JSON.stringify(response.body, null, 2));

    expect(response.status).toBe(200);
    expect(response.body.accessToken).toBeDefined();
    expect(response.body.user).toBeDefined();
    expect(response.body.user.email).toBe(testEmail);
  });

  it('should access protected endpoint with token', async () => {
    console.log('\n🔒 Testing protected endpoint access...');

    // Register and login
    const registerResponse = (await request(app.getHttpServer())
      .post('/api/auth/register')
      .send({
        email: testEmail,
        password: 'Test1234!',
        firstName: 'Debug',
        lastName: 'Test',
      })) as unknown as ApiResponse<RegisterResponseDto>;

    const loginResponse = (await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({
        email: testEmail,
        password: 'Test1234!',
      })) as unknown as ApiResponse<LoginResponseDto>;

    const token = loginResponse.body.accessToken;
    console.log(`Token (first 30 chars): ${token?.substring(0, 30)}...`);
    console.log(`Full token: ${token}`);

    // Manually verify the token
    try {
       
      const jwt = require('jsonwebtoken');
      const decoded: unknown = jwt.verify(
        token,
        process.env.JWT_ACCESS_SECRET ||
          'test-secret-key-for-integration-tests',
      );
      console.log('✅ Token verification succeeded:', decoded);
    } catch (e: unknown) {
      const error = e as Error;
      console.log('❌ Token verification failed:', error.message);
    }

    // Try to create a task
    const taskResponse = (await request(app.getHttpServer())
      .post('/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Test Task from Auth Debug',
      })) as unknown as ApiResponse<CreateTaskResponse>;

    console.log(`Task creation status: ${taskResponse.status}`);
    console.log(`Task response:`, JSON.stringify(taskResponse.body, null, 2));

    expect(taskResponse.status).toBe(201);
    expect(taskResponse.body.id).toBeDefined();
    expect(taskResponse.body.title).toBe('Test Task from Auth Debug');
  });
});
