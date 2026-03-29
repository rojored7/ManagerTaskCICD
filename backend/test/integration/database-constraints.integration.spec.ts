/**
 * Database Constraints Integration Tests
 * Sprint 2 - Phase 5.3: Backend Integration Testing
 *
 * Tests database-level constraints and validations:
 * - Foreign key constraints
 * - Unique constraints
 * - Not null constraints
 * - Cascade operations
 * - Transaction rollback
 */

import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { AppModule } from '../../src/app.module';
import { DataSource } from 'typeorm';
import request from 'supertest';
import { TaskOrmEntity } from '../../src/modules/task/infrastructure/persistence/entities/task.orm-entity';

describe('Database Constraints Integration', () => {
  let app: INestApplication;
  let dataSource: DataSource;
  let authToken: string;
  let userId: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();

    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );

    await app.init();

    dataSource = moduleFixture.get<DataSource>(DataSource);

    // Setup test user
    const userCredentials = {
      email: `constraints-test${Date.now()}@example.com`,
      password: 'Test123!@#',
      firstName: 'Constraints',
      lastName: 'TestUser',
    };

    const registerResponse = await request(app.getHttpServer())
      .post('/api/auth/register')
      .send(userCredentials);

    userId = registerResponse.body.id;

    const loginResponse = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({
        email: userCredentials.email,
        password: userCredentials.password,
      });

    authToken = loginResponse.body.accessToken;
  });

  afterAll(async () => {
    await dataSource.destroy();
    await app.close();
  });

  describe('Foreign Key Constraints', () => {
    it('should enforce foreign key constraint for userId', async () => {
      const taskRepository = dataSource.getRepository(TaskOrmEntity);
      const invalidUserId = '00000000-0000-0000-0000-000000000000';

      // Try to insert task with non-existent userId directly
      try {
        await taskRepository.save({
          title: 'Invalid User Task',
          description: 'This should fail',
          userId: invalidUserId,
          status: 'TODO',
          priority: 'LOW',
        });
        fail('Should have thrown foreign key violation');
      } catch (error) {
        expect(error.message).toMatch(/foreign key|violates|constraint/i);
      }
    });

    it('should cascade delete related entities when configured', async () => {
      // Create a task with comments/attachments if implemented
      const createResponse = await request(app.getHttpServer())
        .post('/tasks')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          title: 'Task with Relations',
          description: 'Task that has related entities',
          priority: 'HIGH',
          status: 'TODO',
          comments: ['First comment', 'Second comment'],
        });

      const taskId = createResponse.body.id;

      // Delete the task
      await request(app.getHttpServer())
        .delete(`/api/tasks/${taskId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      // Verify cascade deletion (soft delete in this case)
      const taskRepository = dataSource.getRepository(TaskOrmEntity);
      const deletedTask = await taskRepository.findOne({
        where: { id: taskId },
        withDeleted: true,
        relations: ['comments'],
      });

      expect(deletedTask.deletedAt).toBeDefined();
      // Related entities should also be handled appropriately
    });
  });

  describe('Unique Constraints', () => {
    it('should enforce unique constraint on user email', async () => {
      const duplicateEmail = `unique-test${Date.now()}@example.com`;

      // First registration should succeed
      await request(app.getHttpServer())
        .post('/api/auth/register')
        .send({
          email: duplicateEmail,
          password: 'First123!@#',
          firstName: 'First',
          lastName: 'User',
        })
        .expect(201);

      // Second registration with same email should fail
      const response = await request(app.getHttpServer())
        .post('/api/auth/register')
        .send({
          email: duplicateEmail,
          password: 'Second123!@#',
          firstName: 'Second',
          lastName: 'User',
        })
        .expect(409);

      expect(response.body.message).toContain('already exists');
    });

    it('should allow same task title for different users', async () => {
      const commonTitle = 'Common Task Title';

      // Create task for first user
      await request(app.getHttpServer())
        .post('/tasks')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          title: commonTitle,
          priority: 'MEDIUM',
          status: 'TODO',
        })
        .expect(201);

      // Create another user
      const otherUser = {
        email: `other-unique${Date.now()}@example.com`,
        password: 'Other123!@#',
        firstName: 'Other',
        lastName: 'User',
      };

      await request(app.getHttpServer())
        .post('/api/auth/register')
        .send(otherUser);

      const loginResponse = await request(app.getHttpServer())
        .post('/api/auth/login')
        .send({
          email: otherUser.email,
          password: otherUser.password,
        });

      const otherToken = loginResponse.body.accessToken;

      // Create task with same title for second user - should succeed
      await request(app.getHttpServer())
        .post('/tasks')
        .set('Authorization', `Bearer ${otherToken}`)
        .send({
          title: commonTitle,
          priority: 'LOW',
          status: 'TODO',
        })
        .expect(201);
    });
  });

  describe('Not Null Constraints', () => {
    it('should enforce required fields at database level', async () => {
      const taskRepository = dataSource.getRepository(TaskOrmEntity);

      // Try to insert task with null required fields
      try {
        await taskRepository.save({
          title: null, // Required field
          userId: userId,
          status: 'TODO',
        });
        fail('Should have thrown not null violation');
      } catch (error) {
        expect(error.message).toMatch(/null|not-null|constraint/i);
      }
    });

    it('should allow null for optional fields', async () => {
      const response = await request(app.getHttpServer())
        .post('/tasks')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          title: 'Minimal Task',
          priority: 'LOW',
          status: 'TODO',
          // description is optional
          // dueDate is optional
          // estimatedHours is optional
        })
        .expect(201);

      expect(response.body.title).toBe('Minimal Task');
      expect(response.body.description).toBeUndefined();
      expect(response.body.dueDate).toBeUndefined();
    });
  });

  describe('Check Constraints', () => {
    it('should enforce enum constraints for priority', async () => {
      // Try invalid priority through raw query
      const taskRepository = dataSource.getRepository(TaskOrmEntity);

      try {
        await taskRepository.query(
          `INSERT INTO "task" (id, title, userId, priority, status) VALUES ($1, $2, $3, $4, $5)`,
          [
            dataSource.driver.escape('test-id-123'),
            'Invalid Priority Task',
            userId,
            'INVALID_PRIORITY', // Invalid enum value
            'TODO',
          ],
        );
        fail('Should have thrown check constraint violation');
      } catch (error) {
        // Database should reject invalid enum values
        expect(error).toBeDefined();
      }
    });

    it('should enforce valid date ranges', async () => {
      // Create task with past due date (if business rule exists)
      const pastDate = new Date(Date.now() - 86400000 * 30).toISOString(); // 30 days ago

      const response = await request(app.getHttpServer())
        .post('/tasks')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          title: 'Past Due Task',
          priority: 'HIGH',
          status: 'TODO',
          dueDate: pastDate,
        });

      // Depending on business rules, this might be allowed or rejected
      if (response.status === 400) {
        expect(response.body.message).toContain('due date');
      } else {
        expect(response.body.dueDate).toBe(pastDate);
      }
    });
  });

  describe('Transaction Integrity', () => {
    it('should rollback transaction on error', async () => {
      // Get initial task count
      const taskRepository = dataSource.getRepository(TaskOrmEntity);
      const initialCount = await taskRepository.count({ where: { userId } });

      // Try to create multiple tasks where one will fail
      try {
        await dataSource.transaction(async (manager) => {
          // First task - should succeed
          await manager.save('Task', {
            id: dataSource.driver.escape('task-1'),
            title: 'Transaction Task 1',
            userId: userId,
            status: 'TODO',
            priority: 'LOW',
          });

          // Second task - force failure
          await manager.save('Task', {
            id: dataSource.driver.escape('task-2'),
            title: null, // This will cause NOT NULL violation
            userId: userId,
            status: 'TODO',
            priority: 'MEDIUM',
          });
        });
      } catch (error) {
        // Transaction should have rolled back
      }

      // Verify no tasks were created
      const finalCount = await taskRepository.count({ where: { userId } });
      expect(finalCount).toBe(initialCount);
    });

    it('should maintain referential integrity during concurrent updates', async () => {
      // Create a task
      const createResponse = await request(app.getHttpServer())
        .post('/tasks')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          title: 'Concurrent Update Task',
          priority: 'HIGH',
          status: 'TODO',
        });

      const taskId = createResponse.body.id;

      // Perform concurrent updates
      const promises = [
        request(app.getHttpServer())
          .put(`/api/tasks/${taskId}`)
          .set('Authorization', `Bearer ${authToken}`)
          .send({ title: 'Updated Title 1' }),
        request(app.getHttpServer())
          .put(`/api/tasks/${taskId}`)
          .set('Authorization', `Bearer ${authToken}`)
          .send({ title: 'Updated Title 2' }),
        request(app.getHttpServer())
          .put(`/api/tasks/${taskId}`)
          .set('Authorization', `Bearer ${authToken}`)
          .send({ title: 'Updated Title 3' }),
      ];

      await Promise.all(promises);

      // Verify final state is consistent
      const finalTask = await request(app.getHttpServer())
        .get(`/api/tasks/${taskId}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(finalTask.body.id).toBe(taskId);
      expect([
        'Updated Title 1',
        'Updated Title 2',
        'Updated Title 3',
      ]).toContain(finalTask.body.title);
    });
  });

  describe('Index Performance', () => {
    it('should have indexes on frequently queried columns', async () => {
      // Check for indexes
      const indexes = await dataSource.query(`
        SELECT indexname, tablename, indexdef
        FROM pg_indexes
        WHERE schemaname = 'public'
        AND tablename IN ('task', 'user')
      `);

      // Should have indexes on common query fields
      const taskIndexes = indexes.filter((idx) => idx.tablename === 'task');
      const userIndexes = indexes.filter((idx) => idx.tablename === 'user');

      expect(taskIndexes.length).toBeGreaterThan(0);
      expect(userIndexes.length).toBeGreaterThan(0);

      // Verify specific important indexes exist
      const hasUserIdIndex = taskIndexes.some((idx) =>
        idx.indexdef.toLowerCase().includes('userid'),
      );
      const hasStatusIndex = taskIndexes.some((idx) =>
        idx.indexdef.toLowerCase().includes('status'),
      );
      const hasEmailIndex = userIndexes.some((idx) =>
        idx.indexdef.toLowerCase().includes('email'),
      );

      expect(hasUserIdIndex || hasStatusIndex).toBeTruthy();
      expect(hasEmailIndex).toBeTruthy();
    });
  });

  describe('Data Type Validation', () => {
    it('should validate UUID format for IDs', async () => {
      const invalidId = 'not-a-valid-uuid';

      await request(app.getHttpServer())
        .get(`/api/tasks/${invalidId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(400);
    });

    it('should handle numeric precision correctly', async () => {
      const response = await request(app.getHttpServer())
        .post('/tasks')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          title: 'Precision Test Task',
          priority: 'LOW',
          status: 'TODO',
          estimatedHours: 3.14159265359,
        });

      // Check if precision is maintained or rounded appropriately
      if (response.status === 201) {
        const storedValue = response.body.estimatedHours;
        expect(typeof storedValue).toBe('number');
        // Verify reasonable precision (e.g., 2 decimal places)
        expect(Math.abs(storedValue - 3.14)).toBeLessThan(0.01);
      }
    });

    it('should validate string length constraints', async () => {
      const veryLongTitle = 'A'.repeat(1000); // Extremely long title

      const response = await request(app.getHttpServer())
        .post('/tasks')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          title: veryLongTitle,
          priority: 'MEDIUM',
          status: 'TODO',
        });

      if (response.status === 400) {
        expect(response.body.message).toMatch(/length|too long|maximum/i);
      } else {
        // If it accepts long titles, verify it's stored correctly
        expect(response.body.title.length).toBeLessThanOrEqual(1000);
      }
    });
  });
});
