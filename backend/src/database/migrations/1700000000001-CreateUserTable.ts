import { MigrationInterface, QueryRunner, Table, TableIndex } from 'typeorm';

export class CreateUserTable1700000000001 implements MigrationInterface {
  name = 'CreateUserTable1700000000001';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Create user_management schema if not exists
    await queryRunner.query(`CREATE SCHEMA IF NOT EXISTS "user_management"`);

    // Create UUID extension if not exists
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "uuid-ossp"`);

    // Create users table
    await queryRunner.createTable(
      new Table({
        schema: 'user_management',
        name: 'users',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            default: 'uuid_generate_v4()',
            isGenerated: true,
            generationStrategy: 'uuid'
          },
          {
            name: 'email',
            type: 'varchar',
            isUnique: true,
            isNullable: false
          },
          {
            name: 'password',
            type: 'varchar',
            length: '255',
            isNullable: false
          },
          {
            name: 'firstName',
            type: 'varchar',
            length: '100',
            isNullable: false
          },
          {
            name: 'lastName',
            type: 'varchar',
            length: '100',
            isNullable: false
          },
          {
            name: 'avatar',
            type: 'varchar',
            length: '255',
            isNullable: true
          },
          {
            name: 'isEmailVerified',
            type: 'boolean',
            default: false
          },
          {
            name: 'subscriptionPlan',
            type: 'enum',
            enum: ['FREE', 'PREMIUM', 'BUSINESS'],
            default: "'FREE'"
          },
          {
            name: 'language',
            type: 'varchar',
            length: '10',
            default: "'en'"
          },
          {
            name: 'timezone',
            type: 'varchar',
            length: '50',
            default: "'UTC'"
          },
          {
            name: 'storageUsed',
            type: 'bigint',
            default: 0
          },
          {
            name: 'preferences',
            type: 'jsonb',
            isNullable: true
          },
          {
            name: 'loginAttempts',
            type: 'int',
            default: 0
          },
          {
            name: 'lockedUntil',
            type: 'timestamptz',
            isNullable: true
          },
          {
            name: 'emailVerificationToken',
            type: 'varchar',
            length: '255',
            isNullable: true
          },
          {
            name: 'emailVerificationExpires',
            type: 'timestamptz',
            isNullable: true
          },
          {
            name: 'passwordResetToken',
            type: 'varchar',
            length: '255',
            isNullable: true
          },
          {
            name: 'passwordResetExpires',
            type: 'timestamptz',
            isNullable: true
          },
          {
            name: 'refreshTokens',
            type: 'text[]',
            isNullable: true
          },
          {
            name: 'lastLogin',
            type: 'timestamptz',
            isNullable: true
          },
          {
            name: 'createdAt',
            type: 'timestamptz',
            default: 'CURRENT_TIMESTAMP'
          },
          {
            name: 'updatedAt',
            type: 'timestamptz',
            default: 'CURRENT_TIMESTAMP'
          },
          {
            name: 'deletedAt',
            type: 'timestamptz',
            isNullable: true
          }
        ]
      }),
      true
    );

    // Create indexes for better query performance
    await queryRunner.createIndex(
      'user_management.users',
      new TableIndex({
        name: 'IDX_USER_EMAIL',
        columnNames: ['email']
      })
    );

    await queryRunner.createIndex(
      'user_management.users',
      new TableIndex({
        name: 'IDX_USER_EMAIL_VERIFICATION_TOKEN',
        columnNames: ['emailVerificationToken'],
        where: '"emailVerificationToken" IS NOT NULL'
      })
    );

    await queryRunner.createIndex(
      'user_management.users',
      new TableIndex({
        name: 'IDX_USER_PASSWORD_RESET_TOKEN',
        columnNames: ['passwordResetToken'],
        where: '"passwordResetToken" IS NOT NULL'
      })
    );

    await queryRunner.createIndex(
      'user_management.users',
      new TableIndex({
        name: 'IDX_USER_DELETED_AT',
        columnNames: ['deletedAt'],
        where: '"deletedAt" IS NULL'
      })
    );

    await queryRunner.createIndex(
      'user_management.users',
      new TableIndex({
        name: 'IDX_USER_SUBSCRIPTION_PLAN',
        columnNames: ['subscriptionPlan']
      })
    );

    // Create trigger for updatedAt
    await queryRunner.query(`
      CREATE OR REPLACE FUNCTION update_updated_at_column()
      RETURNS TRIGGER AS $$
      BEGIN
        NEW."updatedAt" = CURRENT_TIMESTAMP;
        RETURN NEW;
      END;
      $$ language 'plpgsql';
    `);

    await queryRunner.query(`
      CREATE TRIGGER update_user_management_users_updated_at
      BEFORE UPDATE ON user_management.users
      FOR EACH ROW
      EXECUTE FUNCTION update_updated_at_column();
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop trigger
    await queryRunner.query(`
      DROP TRIGGER IF EXISTS update_user_management_users_updated_at ON user_management.users;
    `);

    // Drop function
    await queryRunner.query(`
      DROP FUNCTION IF EXISTS update_updated_at_column();
    `);

    // Drop indexes
    await queryRunner.dropIndex('user_management.users', 'IDX_USER_SUBSCRIPTION_PLAN');
    await queryRunner.dropIndex('user_management.users', 'IDX_USER_DELETED_AT');
    await queryRunner.dropIndex('user_management.users', 'IDX_USER_PASSWORD_RESET_TOKEN');
    await queryRunner.dropIndex('user_management.users', 'IDX_USER_EMAIL_VERIFICATION_TOKEN');
    await queryRunner.dropIndex('user_management.users', 'IDX_USER_EMAIL');

    // Drop table
    await queryRunner.dropTable('user_management.users');

    // Drop schema (be careful - this will fail if other tables exist in the schema)
    await queryRunner.query(`DROP SCHEMA IF EXISTS "user_management" CASCADE`);
  }
}