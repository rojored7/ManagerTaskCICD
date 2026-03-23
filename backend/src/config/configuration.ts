import * as fs from 'fs';
import * as path from 'path';

// Read runtime infrastructure configuration
const loadRuntimeInfrastructure = () => {
  try {
    const infrastructurePath = path.join(
      process.cwd(),
      '..',
      '.project-orchestration',
      'runtime-infrastructure.json',
    );

    if (fs.existsSync(infrastructurePath)) {
      const content = fs.readFileSync(infrastructurePath, 'utf-8');
      return JSON.parse(content);
    }
  } catch (error) {
    console.warn('Could not load runtime-infrastructure.json:', error);
  }
  return null;
};

const runtimeInfrastructure = loadRuntimeInfrastructure();

// Extract service configurations from runtime infrastructure
const getServiceConfig = (serviceName: string) => {
  if (!runtimeInfrastructure) return null;

  return runtimeInfrastructure.services?.find(
    (service: any) => service.service_name === serviceName
  );
};

const postgresConfig = getServiceConfig('PostgreSQL Database');
const redisConfig = getServiceConfig('Redis Cache');
const backendConfig = getServiceConfig('Backend API');

export interface DatabaseConfig {
  type: 'postgres';
  host: string;
  port: number;
  username: string;
  password: string;
  database: string;
  synchronize: boolean;
  logging: boolean;
  entities: string[];
  migrations: string[];
  migrationsRun: boolean;
  poolSize: number;
}

export interface RedisConfig {
  host: string;
  port: number;
  ttl: number;
  password?: string;
}

export interface AppConfig {
  port: number;
  environment: string;
  apiPrefix: string;
  corsOrigin: string;
}

export interface JwtConfig {
  secret: string;
  accessTokenExpiresIn: string;
  refreshTokenExpiresIn: string;
}

export interface EmailConfig {
  provider: 'sendgrid' | 'ses' | 'smtp';
  from: string;
  apiKey?: string;
  smtpHost?: string;
  smtpPort?: number;
  smtpUser?: string;
  smtpPass?: string;
}

export interface Configuration {
  app: AppConfig;
  database: DatabaseConfig;
  redis: RedisConfig;
  jwt: JwtConfig;
  email: EmailConfig;
}

export default (): Configuration => ({
  app: {
    port: backendConfig?.final_external_port || parseInt(process.env.PORT || '8010', 10),
    environment: process.env.NODE_ENV || 'development',
    apiPrefix: process.env.API_PREFIX || 'api',
    corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:3010',
  },
  database: {
    type: 'postgres',
    host: process.env.DB_HOST || 'localhost',
    port: postgresConfig?.final_external_port || parseInt(process.env.DB_PORT || '5433', 10),
    username: process.env.DB_USERNAME || 'taskmanager_user',
    password: process.env.DB_PASSWORD || 'taskmanager_password',
    database: process.env.DB_NAME || 'taskmanager_dev',
    synchronize: false, // NEVER true in production
    logging: process.env.NODE_ENV === 'development',
    entities: ['dist/**/*.entity.js'],
    migrations: ['dist/database/migrations/*.js'],
    migrationsRun: true,
    poolSize: parseInt(process.env.DB_POOL_SIZE || '10', 10),
  },
  redis: {
    host: process.env.REDIS_HOST || 'localhost',
    port: redisConfig?.final_external_port || parseInt(process.env.REDIS_PORT || '6380', 10),
    ttl: parseInt(process.env.REDIS_TTL || '3600', 10),
    password: process.env.REDIS_PASSWORD,
  },
  jwt: {
    secret: process.env.JWT_SECRET || 'task-manager-jwt-secret-change-in-production',
    accessTokenExpiresIn: process.env.JWT_ACCESS_EXPIRES || '15m',
    refreshTokenExpiresIn: process.env.JWT_REFRESH_EXPIRES || '7d',
  },
  email: {
    provider: (process.env.EMAIL_PROVIDER as 'sendgrid' | 'ses' | 'smtp') || 'smtp',
    from: process.env.EMAIL_FROM || 'noreply@taskmanager.com',
    apiKey: process.env.EMAIL_API_KEY,
    smtpHost: process.env.SMTP_HOST || 'localhost',
    smtpPort: parseInt(process.env.SMTP_PORT || '1025', 10),
    smtpUser: process.env.SMTP_USER,
    smtpPass: process.env.SMTP_PASS,
  },
});