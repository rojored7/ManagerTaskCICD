import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Migration: Add Task Indexes for Performance Optimization
 *
 * This migration creates indexes to optimize task queries:
 * - Full-text search index for title and description
 * - Composite index for user queries with status and due date filters
 * - Index for subtask queries (parent_task_id)
 * - Index for sorting by creation date
 *
 * Sprint: 2
 * Requirement: S2-INFRA-002
 */
export class AddTaskIndexes1732500000000 implements MigrationInterface {
  name = 'AddTaskIndexes1732500000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Create task_management schema if not exists
    await queryRunner.query(`
      CREATE SCHEMA IF NOT EXISTS task_management;
    `);

    // Create tasks table if not exists (for Sprint 2)
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS task_management.tasks (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID NOT NULL,
        parent_task_id UUID,
        title VARCHAR(255) NOT NULL,
        description TEXT,
        status VARCHAR(50) NOT NULL DEFAULT 'pending',
        priority VARCHAR(20) NOT NULL DEFAULT 'medium',
        due_date TIMESTAMP,
        completed_at TIMESTAMP,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        deleted_at TIMESTAMP,
        metadata JSONB DEFAULT '{}',
        CONSTRAINT fk_parent_task FOREIGN KEY (parent_task_id)
          REFERENCES task_management.tasks(id) ON DELETE CASCADE
      );
    `);

    // 1. Create GIN index for full-text search on title and description
    // This enables efficient text search queries using PostgreSQL's full-text search
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS idx_tasks_fulltext
      ON task_management.tasks
      USING gin(to_tsvector('english',
        COALESCE(title, '') || ' ' || COALESCE(description, '')
      ));
    `);

    // 2. Create composite index for user queries with status and due date filters
    // This optimizes queries like: SELECT * FROM tasks WHERE user_id = ? AND status = ? ORDER BY due_date
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS idx_tasks_user_status_due
      ON task_management.tasks (user_id, status, due_date)
      WHERE deleted_at IS NULL;
    `);

    // 3. Create index for subtask queries (parent_task_id)
    // This optimizes queries for fetching subtasks of a parent task
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS idx_tasks_parent
      ON task_management.tasks (parent_task_id)
      WHERE parent_task_id IS NOT NULL AND deleted_at IS NULL;
    `);

    // 4. Create index for sorting by creation date
    // This optimizes queries that sort tasks by creation date
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS idx_tasks_created
      ON task_management.tasks (created_at DESC)
      WHERE deleted_at IS NULL;
    `);

    // 5. Create index for user_id alone for simple user task queries
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS idx_tasks_user
      ON task_management.tasks (user_id)
      WHERE deleted_at IS NULL;
    `);

    // 6. Create index for status queries
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS idx_tasks_status
      ON task_management.tasks (status)
      WHERE deleted_at IS NULL;
    `);

    // 7. Create index for due date queries (upcoming tasks)
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS idx_tasks_due_date
      ON task_management.tasks (due_date)
      WHERE due_date IS NOT NULL AND deleted_at IS NULL;
    `);

    // 8. Create index for priority-based queries
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS idx_tasks_priority
      ON task_management.tasks (priority, due_date)
      WHERE deleted_at IS NULL;
    `);

    // 9. Create partial index for active tasks (not completed)
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS idx_tasks_active
      ON task_management.tasks (user_id, due_date)
      WHERE status != 'completed' AND deleted_at IS NULL;
    `);

    // 10. Create index for soft-deleted records (for recovery queries)
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS idx_tasks_deleted
      ON task_management.tasks (deleted_at)
      WHERE deleted_at IS NOT NULL;
    `);

    // Create trigger to update the updated_at timestamp
    await queryRunner.query(`
      CREATE OR REPLACE FUNCTION task_management.update_updated_at_column()
      RETURNS TRIGGER AS $$
      BEGIN
        NEW.updated_at = CURRENT_TIMESTAMP;
        RETURN NEW;
      END;
      $$ language 'plpgsql';
    `);

    await queryRunner.query(`
      CREATE TRIGGER update_tasks_updated_at
      BEFORE UPDATE ON task_management.tasks
      FOR EACH ROW
      EXECUTE FUNCTION task_management.update_updated_at_column();
    `);

    // Log successful migration
    console.log('Task indexes created successfully:');
    console.log('- Full-text search index on title and description');
    console.log('- Composite index on (user_id, status, due_date)');
    console.log('- Parent task index for subtask queries');
    console.log('- Creation date index for sorting');
    console.log('- Additional performance indexes for common queries');
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop all indexes in reverse order
    await queryRunner.query(
      `DROP INDEX IF EXISTS task_management.idx_tasks_deleted;`,
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS task_management.idx_tasks_active;`,
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS task_management.idx_tasks_priority;`,
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS task_management.idx_tasks_due_date;`,
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS task_management.idx_tasks_status;`,
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS task_management.idx_tasks_user;`,
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS task_management.idx_tasks_created;`,
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS task_management.idx_tasks_parent;`,
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS task_management.idx_tasks_user_status_due;`,
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS task_management.idx_tasks_fulltext;`,
    );

    // Drop trigger and function
    await queryRunner.query(
      `DROP TRIGGER IF EXISTS update_tasks_updated_at ON task_management.tasks;`,
    );
    await queryRunner.query(
      `DROP FUNCTION IF EXISTS task_management.update_updated_at_column();`,
    );

    // Optionally drop the tasks table and schema (commented out for safety)
    // await queryRunner.query(`DROP TABLE IF EXISTS task_management.tasks;`);
    // await queryRunner.query(`DROP SCHEMA IF EXISTS task_management;`);
  }
}
