import { DataSource } from 'typeorm';
import { config } from 'dotenv';
import { join } from 'path';

config();

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DATABASE_HOST || 'localhost',
  port: parseInt(process.env.DATABASE_PORT || '5434', 10),
  username: process.env.DATABASE_USER || 'taskmanager_user',
  password: process.env.DATABASE_PASSWORD || 'taskmanager_dev_password_2024',
  database: process.env.DATABASE_NAME || 'taskmanager_dev',
  synchronize: false,
  logging: process.env.NODE_ENV === 'development',
  entities: [join(__dirname, '..', '**', '*.entity.{ts,js}')],
  migrations: [join(__dirname, '..', 'database', 'migrations', '*.{ts,js}')],
  subscribers: [],
  migrationsTableName: 'typeorm_migrations',
  migrationsRun: false,
});