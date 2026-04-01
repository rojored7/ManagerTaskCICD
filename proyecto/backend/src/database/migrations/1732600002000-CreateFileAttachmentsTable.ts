import {
  MigrationInterface,
  QueryRunner,
  Table,
  TableForeignKey,
  TableIndex,
} from 'typeorm';

export class CreateFileAttachmentsTable1732600002000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Create task_file_attachments table
    await queryRunner.createTable(
      new Table({
        name: 'task_file_attachments',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            default: 'gen_random_uuid()',
          },
          {
            name: 'filename',
            type: 'varchar',
            length: '255',
            isNullable: false,
          },
          {
            name: 's3_key',
            type: 'varchar',
            length: '500',
            isNullable: false,
          },
          {
            name: 'content_type',
            type: 'varchar',
            length: '100',
            isNullable: false,
          },
          {
            name: 'size_bytes',
            type: 'bigint',
            isNullable: false,
          },
          {
            name: 'uploaded_by',
            type: 'uuid',
            isNullable: false,
          },
          {
            name: 'task_id',
            type: 'uuid',
            isNullable: false,
          },
          {
            name: 'uploaded_at',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
          },
        ],
      }),
      true,
    );

    // Add foreign key for task_id
    await queryRunner.createForeignKey(
      'task_file_attachments',
      new TableForeignKey({
        name: 'FK_task_file_attachments_task_id',
        columnNames: ['task_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'tasks',
        onDelete: 'CASCADE',
      }),
    );

    // Add foreign key for uploaded_by
    await queryRunner.createForeignKey(
      'task_file_attachments',
      new TableForeignKey({
        name: 'FK_task_file_attachments_uploaded_by',
        columnNames: ['uploaded_by'],
        referencedColumnNames: ['id'],
        referencedTableName: 'users',
        onDelete: 'CASCADE',
      }),
    );

    // Create indexes
    await queryRunner.createIndex(
      'task_file_attachments',
      new TableIndex({
        name: 'IDX_task_file_attachments_task_id',
        columnNames: ['task_id'],
      }),
    );

    await queryRunner.createIndex(
      'task_file_attachments',
      new TableIndex({
        name: 'IDX_task_file_attachments_uploaded_by',
        columnNames: ['uploaded_by'],
      }),
    );

    await queryRunner.createIndex(
      'task_file_attachments',
      new TableIndex({
        name: 'IDX_task_file_attachments_s3_key',
        columnNames: ['s3_key'],
        isUnique: true,
      }),
    );

    // Add constraints
    await queryRunner.query(`
      ALTER TABLE task_file_attachments
      ADD CONSTRAINT CHK_file_size_positive CHECK (size_bytes > 0),
      ADD CONSTRAINT CHK_file_size_max CHECK (size_bytes <= 52428800);
    `); // Max 50MB
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop indexes
    await queryRunner.dropIndex(
      'task_file_attachments',
      'IDX_task_file_attachments_s3_key',
    );
    await queryRunner.dropIndex(
      'task_file_attachments',
      'IDX_task_file_attachments_uploaded_by',
    );
    await queryRunner.dropIndex(
      'task_file_attachments',
      'IDX_task_file_attachments_task_id',
    );

    // Drop foreign keys
    await queryRunner.dropForeignKey(
      'task_file_attachments',
      'FK_task_file_attachments_uploaded_by',
    );
    await queryRunner.dropForeignKey(
      'task_file_attachments',
      'FK_task_file_attachments_task_id',
    );

    // Drop table
    await queryRunner.dropTable('task_file_attachments');
  }
}
