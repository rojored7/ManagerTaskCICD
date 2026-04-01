import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import request from 'supertest';
import { AuthModule } from '../../src/modules/auth/auth.module';
import { UserModule } from '../../src/modules/user/user.module';
import { DataSource } from 'typeorm';
import { UserEntity } from '../../src/modules/user/infrastructure/persistence/entities/user.entity';

describe('Auth Registration Integration Tests', () => {
  let app: INestApplication;
  let dataSource: DataSource;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [
        ConfigModule.forRoot({
          isGlobal: true,
          envFilePath: '.env.test',
        }),
        TypeOrmModule.forRootAsync({
          imports: [ConfigModule],
          inject: [ConfigService],
          useFactory: async (configService: ConfigService) => ({
            type: 'postgres',
            host: configService.get('DB_HOST', 'localhost'),
            port: configService.get('DB_PORT', 5434),
            username: configService.get('DB_USER', 'taskmanager_user'),
            password: configService.get(
              'DB_PASSWORD',
              'taskmanager_dev_password_2024',
            ),
            database: configService.get('DB_NAME', 'taskmanager_test'),
            entities: [UserEntity],
            synchronize: true,
            logging: false,
          }),
        }),
        AuthModule,
        UserModule,
      ],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();

    // Get database connection
    dataSource = moduleFixture.get(DataSource);
  });

  afterAll(async () => {
    await dataSource.destroy();
    await app.close();
  });

  beforeEach(async () => {
    // Clean up database before each test - delete all users carefully
    try {
      // Delete in reverse order of dependencies
      await dataSource.query('DELETE FROM tasks WHERE 1=1');
      await dataSource.query('DELETE FROM users WHERE 1=1');
    } catch (error) {
      // If tables don't exist or other errors, continue
      console.log('Cleanup warning:', error.message);
    }
  });

  describe('POST /auth/register', () => {
    it('should register a new user and save to database', async () => {
      const registerDto = {
        email: 'test@example.com',
        password: 'Test1234!',
        name: 'Test User',
      };

      // Perform registration
      const response = await request(app.getHttpServer())
        .post('/api/auth/register')
        .send(registerDto)
        .expect(201);

      // Verify response - check actual structure
      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('email');
      expect(response.body.email).toBe(registerDto.email);
      expect(response.body).toHaveProperty('name');
      expect(response.body.name).toBe(registerDto.name);
      // expect(response.body).toHaveProperty('message');
      // expect(response.body.message).toBe('User registered successfully');

      // Verify user was saved to database
      const userRepository = dataSource.getRepository(UserEntity);
      const savedUser = await userRepository.findOne({
        where: { email: registerDto.email },
      });

      expect(savedUser).toBeDefined();
      expect(savedUser?.email).toBe(registerDto.email);
      expect(savedUser?.firstName).toBe('Test');
      expect(savedUser?.lastName).toBe('User');

      // Password should be hashed, not plain text
      expect(savedUser?.password).not.toBe(registerDto.password);
      expect(savedUser?.password).toContain('$2b$'); // bcrypt hash prefix
    });

    it('should not allow duplicate email registration', async () => {
      const registerDto = {
        email: 'duplicate@example.com',
        password: 'Test1234!',
        name: 'First User',
      };

      // Register first user
      await request(app.getHttpServer())
        .post('/api/auth/register')
        .send(registerDto)
        .expect(201);

      // Try to register with same email
      const response = await request(app.getHttpServer())
        .post('/api/auth/register')
        .send({
          ...registerDto,
          name: 'Second User',
        })
        .expect(400);

      expect(response.body.message).toContain('already exists');

      // Verify only one user in database
      const userRepository = dataSource.getRepository(UserEntity);
      const users = await userRepository.find({
        where: { email: registerDto.email },
      });

      expect(users.length).toBe(1);
      expect(users[0].firstName).toBe('First');
    });

    it('should be able to login after registration', async () => {
      const registerDto = {
        email: 'login@example.com',
        password: 'Test1234!',
        name: 'Login User',
      };

      // Register user
      await request(app.getHttpServer())
        .post('/api/auth/register')
        .send(registerDto)
        .expect(201);

      // Login with registered credentials
      const loginResponse = await request(app.getHttpServer())
        .post('/api/auth/login')
        .send({
          email: registerDto.email,
          password: registerDto.password,
        })
        .expect(200);

      expect(loginResponse.body).toHaveProperty('accessToken');
      expect(loginResponse.body).toHaveProperty('refreshToken');
      expect(loginResponse.body.user).toMatchObject({
        email: registerDto.email,
        name: registerDto.name,
      });
    });
  });
});
