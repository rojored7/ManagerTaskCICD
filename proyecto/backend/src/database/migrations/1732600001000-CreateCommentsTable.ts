import {
  MigrationInterface,
  QueryRunner,
  Table,
  TableForeignKey,
  TableIndex,
} from 'typeorm';

export class CreateCommentsTable1732600001000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Create task_comments table
    await queryRunner.createTable(
      new Table({
        name: 'task_comments',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            default: 'gen_random_uuid()',
          },
          {
            name: 'content',
            type: 'text',
            isNullable: false,
          },
          {
            name: 'author_id',
            type: 'uuid',
            isNullable: false,
          },
          {
            name: 'task_id',
            type: 'uuid',
            isNullable: false,
          },
          {
            name: 'mentions',
            type: 'text',
            isNullable: true,
            comment: 'Stored as comma-separated user IDs',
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
        ],
      }),
      true,
    );

    // Add foreign key for task_id
    await queryRunner.createForeignKey(
      'task_comments',
      new TableForeignKey({
        name: 'FK_task_comments_task_id',
        columnNames: ['task_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'tasks',
        onDelete: 'CASCADE',
      }),
    );

    // Add foreign key for author_id
    await queryRunner.createForeignKey(
      'task_comments',
      new TableForeignKey({
        name: 'FK_task_comments_author_id',
        columnNames: ['author_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'users',
        onDelete: 'CASCADE',
      }),
    );

    // Create indexes
    await queryRunner.createIndex(
      'task_comments',
      new TableIndex({
        name: 'IDX_task_comments_task_id',
        columnNames: ['task_id'],
      }),
    );

    await queryRunner.createIndex(
      'task_comments',
      new TableIndex({
        name: 'IDX_task_comments_author_id',
        columnNames: ['author_id'],
      }),
    );

    await queryRunner.createIndex(
      'task_comments',
      new TableIndex({
        name: 'IDX_task_comments_created_at',
        columnNames: ['created_at'],
      }),
    );

    // Add constraint for content length
    await queryRunner.query(`
      ALTER TABLE task_comments
      ADD CONSTRAINT CHK_comment_content_length CHECK (char_length(content) >= 1 AND char_length(content) <= 1000);
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop indexes
    await queryRunner.dropIndex(
      'task_comments',
      'IDX_task_comments_created_at',
    );
    await queryRunner.dropIndex('task_comments', 'IDX_task_comments_author_id');
    await queryRunner.dropIndex('task_comments', 'IDX_task_comments_task_id');

    // Drop foreign keys
    await queryRunner.dropForeignKey(
      'task_comments',
      'FK_task_comments_author_id',
    );
    await queryRunner.dropForeignKey(
      'task_comments',
      'FK_task_comments_task_id',
    );

    // Drop table
    await queryRunner.dropTable('task_comments');
  }
}
