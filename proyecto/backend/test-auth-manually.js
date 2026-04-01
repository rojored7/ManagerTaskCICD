const request = require('supertest');
const { Test } = require('@nestjs/testing');
const { AppModule } = require('./dist/src/app.module');
const { ValidationPipe } = require('@nestjs/common');

async function testAuth() {
  const moduleFixture = await Test.createTestingModule({
    imports: [AppModule],
  }).compile();

  const app = moduleFixture.createNestApplication();
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }));

  await app.init();

  const testEmail = `test${Date.now()}@example.com`;

  // Register
  console.log('1. Registering user...');
  const registerResponse = await request(app.getHttpServer())
    .post('/api/auth/register')
    .send({
      email: testEmail,
      password: 'Test1234!',
      firstName: 'Test',
      lastName: 'User',
    });

  console.log('Register status:', registerResponse.status);
  console.log('Register body:', JSON.stringify(registerResponse.body, null, 2));

  // Login
  console.log('\n2. Logging in...');
  const loginResponse = await request(app.getHttpServer())
    .post('/api/auth/login')
    .send({
      email: testEmail,
      password: 'Test1234!',
    });

  console.log('Login status:', loginResponse.status);
  console.log('Login body:', JSON.stringify(loginResponse.body, null, 2));

  const token = loginResponse.body.accessToken;
  console.log('\n3. Token:', token);

  // Try to access protected endpoint
  console.log('\n4. Accessing protected endpoint...');
  const tasksResponse = await request(app.getHttpServer())
    .get('/tasks')
    .set('Authorization', `Bearer ${token}`);

  console.log('Tasks status:', tasksResponse.status);
  console.log('Tasks body:', JSON.stringify(tasksResponse.body, null, 2));

  await app.close();
}

testAuth().catch(console.error);
