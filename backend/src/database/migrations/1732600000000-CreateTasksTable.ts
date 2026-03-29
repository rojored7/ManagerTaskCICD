import {
  MigrationInterface,
  QueryRunner,
  Table,
  TableForeignKey,
  TableIndex,
} from 'typeorm';

export class CreateTasksTable1732600000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Create tasks table
    await queryRunner.createTable(
      new Table({
        name: 'tasks',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            default: 'gen_random_uuid()',
          },
          {
            name: 'title',
            type: 'varchar',
            length: '200',
            isNullable: false,
          },
          {
            name: 'description',
            type: 'text',
            isNullable: true,
          },
          {
            name: 'status',
            type: 'varchar',
            length: '50',
            default: "'PENDING'",
          },
          {
            name: 'priority',
            type: 'varchar',
            length: '50',
            default: "'MEDIUM'",
          },
          {
            name: 'user_id',
            type: 'uuid',
            isNullable: false,
          },
          {
            name: 'due_date',
            type: 'timestamp',
            isNullable: true,
          },
          {
            name: 'parent_task_id',
            type: 'uuid',
            isNullable: true,
          },
          {
            name: 'tags',
            type: 'text',
            isNullable: true,
            comment: 'Stored as comma-separated values',
          },
          {
            name: 'assigned_to',
            type: 'uuid',
            isNullable: true,
          },
          {
            name: 'estimated_hours',
            type: 'decimal',
            precision: 5,
            scale: 2,
            isNullable: true,
          },
          {
            name: 'completed_at',
            type: 'timestamp',
            isNullable: true,
          },
          {
            name: 'depth',
            type: 'integer',
            default: 1,
          },
          {
            name: 'created_at',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
          },
          {
            name: 'updated_at',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
          },
          {
            name: 'deleted_at',
            type: 'timestamp',
            isNullable: true,
          },
        ],
      }),
      true,
    );

    // Add foreign key for parent_task_id (self-referencing)
    await queryRunner.createForeignKey(
      'tasks',
      new TableForeignKey({
        name: 'FK_tasks_parent_task_id',
        columnNames: ['parent_task_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'tasks',
        onDelete: 'CASCADE',
      }),
    );

    // Add foreign key for user_id
    await queryRunner.createForeignKey(
      'tasks',
      new TableForeignKey({
        name: 'FK_tasks_user_id',
        columnNames: ['user_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'users',
        onDelete: 'CASCADE',
      }),
    );

    // Add foreign key for assigned_to
    await queryRunner.createForeignKey(
      'tasks',
      new TableForeignKey({
        name: 'FK_tasks_assigned_to',
        columnNames: ['assigned_to'],
        referencedColumnNames: ['id'],
        referencedTableName: 'users',
        onDelete: 'SET NULL',
      }),
    );

    // Create indexes for performance
    await queryRunner.createIndex(
      'tasks',
      new TableIndex({
        name: 'IDX_tasks_user_id',
        columnNames: ['user_id'],
      }),
    );

    await queryRunner.createIndex(
      'tasks',
      new TableIndex({
        name: 'IDX_tasks_parent_task_id',
        columnNames: ['parent_task_id'],
      }),
    );

    await queryRunner.createIndex(
      'tasks',
      new TableIndex({
        name: 'IDX_tasks_status',
        columnNames: ['status'],
      }),
    );

    await queryRunner.createIndex(
      'tasks',
      new TableIndex({
        name: 'IDX_tasks_priority',
        columnNames: ['priority'],
      }),
    );

    await queryRunner.createIndex(
      'tasks',
      new TableIndex({
        name: 'IDX_tasks_due_date',
        columnNames: ['due_date'],
      }),
    );

    await queryRunner.createIndex(
      'tasks',
      new TableIndex({
        name: 'IDX_tasks_deleted_at',
        columnNames: ['deleted_at'],
      }),
    );

    // Composite index for common queries
    await queryRunner.createIndex(
      'tasks',
      new TableIndex({
        name: 'IDX_tasks_user_status_deleted',
        columnNames: ['user_id', 'status', 'deleted_at'],
      }),
    );

    // Add constraints
    await queryRunner.query(`
      ALTER TABLE tasks
      ADD CONSTRAINT CHK_valid_title_length CHECK (char_length(title) >= 1 AND char_length(title) <= 200),
      ADD CONSTRAINT CHK_valid_status CHECK (status IN ('PENDING', 'IN_PROGRESS', 'BLOCKED', 'COMPLETED', 'CANCELLED', 'ARCHIVED')),
      ADD CONSTRAINT CHK_valid_priority CHECK (priority IN ('URGENT', 'HIGH', 'MEDIUM', 'LOW', 'NONE')),
      ADD CONSTRAINT CHK_valid_depth CHECK (depth >= 1 AND depth <= 3),
      ADD CONSTRAINT CHK_valid_estimated_hours CHECK (estimated_hours >= 0 AND estimated_hours <= 1000);
    `);

    // Create PostgreSQL full-text search index
    await queryRunner.query(`
      CREATE INDEX idx_tasks_fulltext
      ON tasks
      USING gin(to_tsvector('english', title || ' ' || COALESCE(description, '')));
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop full-text search index
    await queryRunner.query('DROP INDEX IF EXISTS idx_tasks_fulltext;');

    // Drop all indexes
    await queryRunner.dropIndex('tasks', 'IDX_tasks_user_status_deleted');
    await queryRunner.dropIndex('tasks', 'IDX_tasks_deleted_at');
    await queryRunner.dropIndex('tasks', 'IDX_tasks_due_date');
    await queryRunner.dropIndex('tasks', 'IDX_tasks_priority');
    await queryRunner.dropIndex('tasks', 'IDX_tasks_status');
    await queryRunner.dropIndex('tasks', 'IDX_tasks_parent_task_id');
    await queryRunner.dropIndex('tasks', 'IDX_tasks_user_id');

    // Drop foreign keys
    await queryRunner.dropForeignKey('tasks', 'FK_tasks_assigned_to');
    await queryRunner.dropForeignKey('tasks', 'FK_tasks_user_id');
    await queryRunner.dropForeignKey('tasks', 'FK_tasks_parent_task_id');

    // Drop table
    await queryRunner.dropTable('tasks');
  }
}
