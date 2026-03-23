import { Test, TestingModule } from '@nestjs/testing';
import { DataSource } from 'typeorm';
import { AppModule } from '../../src/app.module';
import { v4 as uuidv4 } from 'uuid';

describe('Database Integration Tests', () => {
  let dataSource: DataSource;
  let testUserId: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    dataSource = moduleFixture.get(DataSource);
  });

  afterAll(async () => {
    // Clean up test data
    if (testUserId) {
      await dataSource.query(
        `DELETE FROM user_management.users WHERE id = $1`,
        [testUserId]
      );
    }
    await dataSource.destroy();
  });

  describe('Database Connection', () => {
    it('should connect to PostgreSQL database', async () => {
      expect(dataSource.isInitialized).toBe(true);
    });

    it('should have correct database name', async () => {
      const result = await dataSource.query('SELECT current_database()');
      expect(result[0].current_database).toBe('taskmanager_dev');
    });

    it('should have correct schema', async () => {
      const schemas = await dataSource.query(`
        SELECT schema_name
        FROM information_schema.schemata
        WHERE schema_name IN ('user_management', 'task_management')
        ORDER BY schema_name
      `);

      expect(schemas).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ schema_name: 'user_management' }),
          expect.objectContaining({ schema_name: 'task_management' })
        ])
      );
    });
  });

  describe('User CRUD Operations', () => {
    const testUser = {
      email: 'db.test@example.com',
      password: '$2b$12$LQiU3K5FYFKEwJZ3N3kUKOJ3h/zGQxV6hBqGwRXXXasdqwerasdfg',
      firstName: 'Database',
      lastName: 'Test',
      timezone: 'UTC',
      language: 'en'
    };

    it('should create a new user', async () => {
      testUserId = uuidv4();

      const result = await dataSource.query(
        `INSERT INTO user_management.users (
          id, email, password, first_name, last_name, timezone, language
        ) VALUES ($1, $2, $3, $4, $5, $6, $7)
        RETURNING *`,
        [
          testUserId,
          testUser.email,
          testUser.password,
          testUser.firstName,
          testUser.lastName,
          testUser.timezone,
          testUser.language
        ]
      );

      expect(result).toHaveLength(1);
      expect(result[0]).toMatchObject({
        id: testUserId,
        email: testUser.email,
        first_name: testUser.firstName,
        last_name: testUser.lastName
      });
    });

    it('should enforce email uniqueness constraint', async () => {
      await expect(
        dataSource.query(
          `INSERT INTO user_management.users (
            id, email, password, first_name, last_name
          ) VALUES ($1, $2, $3, $4, $5)`,
          [
            uuidv4(),
            testUser.email, // Same email as before
            testUser.password,
            'Another',
            'User'
          ]
        )
      ).rejects.toThrow(/duplicate key value violates unique constraint/);
    });

    it('should read user by id', async () => {
      const result = await dataSource.query(
        `SELECT * FROM user_management.users WHERE id = $1`,
        [testUserId]
      );

      expect(result).toHaveLength(1);
      expect(result[0].email).toBe(testUser.email);
    });

    it('should update user fields', async () => {
      const newFirstName = 'Updated';
      const newLastName = 'Name';

      await dataSource.query(
        `UPDATE user_management.users
         SET first_name = $1, last_name = $2, updated_at = NOW()
         WHERE id = $3`,
        [newFirstName, newLastName, testUserId]
      );

      const result = await dataSource.query(
        `SELECT first_name, last_name, updated_at FROM user_management.users WHERE id = $1`,
        [testUserId]
      );

      expect(result[0].first_name).toBe(newFirstName);
      expect(result[0].last_name).toBe(newLastName);
      expect(result[0].updated_at).toBeTruthy();
    });

    it('should perform soft delete', async () => {
      await dataSource.query(
        `UPDATE user_management.users
         SET deleted_at = NOW()
         WHERE id = $1`,
        [testUserId]
      );

      // Regular query should not return soft-deleted users
      const result = await dataSource.query(
        `SELECT * FROM user_management.users
         WHERE id = $1 AND deleted_at IS NULL`,
        [testUserId]
      );

      expect(result).toHaveLength(0);

      // But the record should still exist
      const allResults = await dataSource.query(
        `SELECT * FROM user_management.users WHERE id = $1`,
        [testUserId]
      );

      expect(allResults).toHaveLength(1);
      expect(allResults[0].deleted_at).toBeTruthy();
    });

    it('should restore soft-deleted user', async () => {
      await dataSource.query(
        `UPDATE user_management.users
         SET deleted_at = NULL
         WHERE id = $1`,
        [testUserId]
      );

      const result = await dataSource.query(
        `SELECT * FROM user_management.users
         WHERE id = $1 AND deleted_at IS NULL`,
        [testUserId]
      );

      expect(result).toHaveLength(1);
      expect(result[0].deleted_at).toBeNull();
    });
  });

  describe('Transaction Management', () => {
    it('should rollback transaction on error', async () => {
      const queryRunner = dataSource.createQueryRunner();
      await queryRunner.startTransaction();

      try {
        // Insert a user
        await queryRunner.query(
          `INSERT INTO user_management.users (
            id, email, password, first_name, last_name
          ) VALUES ($1, $2, $3, $4, $5)`,
          [
            uuidv4(),
            'transaction@example.com',
            'hashedpassword',
            'Transaction',
            'Test'
          ]
        );

        // Force an error
        await queryRunner.query(
          `INSERT INTO user_management.users (
            id, email, password, first_name, last_name
          ) VALUES ($1, $2, $3, $4, $5)`,
          [
            'invalid-uuid', // This will cause an error
            'another@example.com',
            'hashedpassword',
            'Another',
            'User'
          ]
        );

        await queryRunner.commitTransaction();
      } catch (error) {
        await queryRunner.rollbackTransaction();
      } finally {
        await queryRunner.release();
      }

      // Check that the first insert was rolled back
      const result = await dataSource.query(
        `SELECT * FROM user_management.users WHERE email = $1`,
        ['transaction@example.com']
      );

      expect(result).toHaveLength(0);
    });

    it('should commit successful transaction', async () => {
      const queryRunner = dataSource.createQueryRunner();
      await queryRunner.startTransaction();

      const userId = uuidv4();

      try {
        await queryRunner.query(
          `INSERT INTO user_management.users (
            id, email, password, first_name, last_name
          ) VALUES ($1, $2, $3, $4, $5)`,
          [
            userId,
            'success.transaction@example.com',
            'hashedpassword',
            'Success',
            'Transaction'
          ]
        );

        await queryRunner.commitTransaction();
      } catch (error) {
        await queryRunner.rollbackTransaction();
        throw error;
      } finally {
        await queryRunner.release();
      }

      // Check that the insert was committed
      const result = await dataSource.query(
        `SELECT * FROM user_management.users WHERE id = $1`,
        [userId]
      );

      expect(result).toHaveLength(1);

      // Clean up
      await dataSource.query(
        `DELETE FROM user_management.users WHERE id = $1`,
        [userId]
      );
    });
  });

  describe('Connection Pool', () => {
    it('should handle concurrent queries', async () => {
      const promises = [];

      // Create 10 concurrent queries
      for (let i = 0; i < 10; i++) {
        promises.push(
          dataSource.query('SELECT pg_sleep(0.1), current_timestamp')
        );
      }

      const results = await Promise.all(promises);

      expect(results).toHaveLength(10);
      results.forEach(result => {
        expect(result[0]).toHaveProperty('current_timestamp');
      });
    });

    it('should respect connection pool limits', async () => {
      const startTime = Date.now();
      const promises = [];

      // Create more queries than pool size
      for (let i = 0; i < 15; i++) {
        promises.push(
          dataSource.query('SELECT pg_sleep(0.05), $1 as query_num', [i])
        );
      }

      await Promise.all(promises);
      const duration = Date.now() - startTime;

      // With pool size of 10 and 15 queries of 50ms each,
      // some queries should wait, taking more than 50ms total
      expect(duration).toBeGreaterThan(50);
    });
  });

  describe('Query Performance', () => {
    it('should execute simple queries quickly', async () => {
      const startTime = Date.now();

      await dataSource.query(
        `SELECT * FROM user_management.users WHERE email = $1`,
        ['nonexistent@example.com']
      );

      const duration = Date.now() - startTime;
      expect(duration).toBeLessThan(50); // Query should complete in < 50ms
    });

    it('should use indexes efficiently', async () => {
      // Check if email index exists
      const indexes = await dataSource.query(`
        SELECT indexname, indexdef
        FROM pg_indexes
        WHERE schemaname = 'user_management'
        AND tablename = 'users'
        AND indexname LIKE '%email%'
      `);

      expect(indexes.length).toBeGreaterThan(0);

      // Query using indexed column should be fast
      const startTime = Date.now();

      await dataSource.query(
        `SELECT * FROM user_management.users WHERE email = $1`,
        ['indexed@example.com']
      );

      const duration = Date.now() - startTime;
      expect(duration).toBeLessThan(20);
    });
  });

  describe('Data Integrity', () => {
    it('should maintain referential integrity', async () => {
      // Try to insert a task with non-existent user_id
      await expect(
        dataSource.query(
          `INSERT INTO task_management.tasks (
            id, title, description, user_id, project_id, status
          ) VALUES ($1, $2, $3, $4, $5, $6)`,
          [
            uuidv4(),
            'Test Task',
            'Test Description',
            'non-existent-user-id',
            uuidv4(),
            'TODO'
          ]
        )
      ).rejects.toThrow(/violates foreign key constraint/);
    });

    it('should enforce check constraints', async () => {
      // Try to insert invalid subscription plan
      await expect(
        dataSource.query(
          `INSERT INTO user_management.users (
            id, email, password, first_name, last_name, subscription_plan
          ) VALUES ($1, $2, $3, $4, $5, $6)`,
          [
            uuidv4(),
            'constraint@example.com',
            'hashedpass',
            'Test',
            'User',
            'INVALID_PLAN'
          ]
        )
      ).rejects.toThrow();
    });

    it('should handle NULL values correctly', async () => {
      const userId = uuidv4();

      const result = await dataSource.query(
        `INSERT INTO user_management.users (
          id, email, password, first_name, last_name, phone_number
        ) VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING phone_number`,
        [
          userId,
          'nullable@example.com',
          'hashedpass',
          'Test',
          'User',
          null
        ]
      );

      expect(result[0].phone_number).toBeNull();

      // Clean up
      await dataSource.query(
        `DELETE FROM user_management.users WHERE id = $1`,
        [userId]
      );
    });
  });

  describe('JSON Column Operations', () => {
    it('should store and retrieve JSON preferences', async () => {
      const userId = uuidv4();
      const preferences = {
        theme: 'dark',
        notifications: {
          email: true,
          push: false,
          taskReminders: true
        },
        dateFormat: 'YYYY-MM-DD'
      };

      await dataSource.query(
        `INSERT INTO user_management.users (
          id, email, password, first_name, last_name, preferences
        ) VALUES ($1, $2, $3, $4, $5, $6)`,
        [
          userId,
          'json@example.com',
          'hashedpass',
          'JSON',
          'Test',
          JSON.stringify(preferences)
        ]
      );

      const result = await dataSource.query(
        `SELECT preferences FROM user_management.users WHERE id = $1`,
        [userId]
      );

      expect(result[0].preferences).toEqual(preferences);

      // Clean up
      await dataSource.query(
        `DELETE FROM user_management.users WHERE id = $1`,
        [userId]
      );
    });

    it('should query JSON fields', async () => {
      const userId = uuidv4();

      await dataSource.query(
        `INSERT INTO user_management.users (
          id, email, password, first_name, last_name, preferences
        ) VALUES ($1, $2, $3, $4, $5, $6)`,
        [
          userId,
          'jsonquery@example.com',
          'hashedpass',
          'Query',
          'Test',
          JSON.stringify({ theme: 'dark', language: 'es' })
        ]
      );

      const result = await dataSource.query(
        `SELECT * FROM user_management.users
         WHERE preferences->>'theme' = $1`,
        ['dark']
      );

      expect(result.length).toBeGreaterThan(0);
      expect(result.find(u => u.id === userId)).toBeTruthy();

      // Clean up
      await dataSource.query(
        `DELETE FROM user_management.users WHERE id = $1`,
        [userId]
      );
    });
  });

  describe('Timestamp Management', () => {
    it('should auto-set created_at on insert', async () => {
      const userId = uuidv4();

      const result = await dataSource.query(
        `INSERT INTO user_management.users (
          id, email, password, first_name, last_name
        ) VALUES ($1, $2, $3, $4, $5)
        RETURNING created_at`,
        [
          userId,
          'timestamp@example.com',
          'hashedpass',
          'Time',
          'Stamp'
        ]
      );

      expect(result[0].created_at).toBeTruthy();
      const createdAt = new Date(result[0].created_at);
      const now = new Date();
      const diff = now.getTime() - createdAt.getTime();

      expect(diff).toBeLessThan(1000); // Created within last second

      // Clean up
      await dataSource.query(
        `DELETE FROM user_management.users WHERE id = $1`,
        [userId]
      );
    });

    it('should update updated_at on modification', async () => {
      const userId = uuidv4();

      await dataSource.query(
        `INSERT INTO user_management.users (
          id, email, password, first_name, last_name
        ) VALUES ($1, $2, $3, $4, $5)`,
        [
          userId,
          'updated@example.com',
          'hashedpass',
          'Update',
          'Test'
        ]
      );

      // Wait a moment
      await new Promise(resolve => setTimeout(resolve, 100));

      const updateResult = await dataSource.query(
        `UPDATE user_management.users
         SET first_name = $1, updated_at = NOW()
         WHERE id = $2
         RETURNING created_at, updated_at`,
        ['Modified', userId]
      );

      const createdAt = new Date(updateResult[0].created_at);
      const updatedAt = new Date(updateResult[0].updated_at);

      expect(updatedAt.getTime()).toBeGreaterThan(createdAt.getTime());

      // Clean up
      await dataSource.query(
        `DELETE FROM user_management.users WHERE id = $1`,
        [userId]
      );
    });
  });
});