import { Injectable } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';

export interface PostgresConfig {
  host: string;
  port: number;
  username: string;
  password: string;
  database: string;
  endpoint: string;
}

export interface RedisConfig {
  host: string;
  port: number;
  endpoint: string;
}

export interface BackendConfig {
  host: string;
  port: number;
  internalPort: number;
  endpoint: string;
  apiDocs: string;
  healthEndpoint: string;
}

export interface MailhogConfig {
  smtpHost: string;
  smtpPort: number;
  webUI: string;
}

export interface RuntimeInfrastructure {
  postgres: PostgresConfig;
  redis: RedisConfig;
  backend: BackendConfig;
  mailhog: MailhogConfig;
  environment: string;
  projectName: string;
}

@Injectable()
export class RuntimeInfrastructureConfig {
  private config: RuntimeInfrastructure;

  constructor() {
    this.loadConfig();
  }

  private loadConfig(): void {
    try {
      // Read the central infrastructure configuration file
      const configPath = path.resolve(
        process.cwd(),
        '..',
        '.project-orchestration',
        'runtime-infrastructure.json'
      );

      const configContent = fs.readFileSync(configPath, 'utf-8');
      const runtimeConfig = JSON.parse(configContent);

      // Extract services configurations
      const postgresService = runtimeConfig.services.find(
        (s: any) => s.service_name === 'PostgreSQL Database'
      );
      const redisService = runtimeConfig.services.find(
        (s: any) => s.service_name === 'Redis Cache'
      );
      const backendService = runtimeConfig.services.find(
        (s: any) => s.service_name === 'Backend API'
      );
      const mailhogService = runtimeConfig.services.find(
        (s: any) => s.service_name === 'Mailhog'
      );

      // Parse PostgreSQL configuration
      const postgresEndpoint = postgresService.endpoint;
      const postgresUrl = new URL(postgresEndpoint.replace('postgresql://', 'http://'));

      this.config = {
        postgres: {
          host: process.env.NODE_ENV === 'production'
            ? process.env.DATABASE_HOST || 'postgres'
            : 'localhost',
          port: postgresService.final_external_port || 5433,
          username: postgresService.environment_variables.POSTGRES_USER,
          password: process.env.DATABASE_PASSWORD || 'taskmanager_pass',
          database: postgresService.environment_variables.POSTGRES_DB,
          endpoint: postgresEndpoint
        },
        redis: {
          host: process.env.NODE_ENV === 'production'
            ? process.env.REDIS_HOST || 'redis'
            : 'localhost',
          port: redisService.final_external_port || 6380,
          endpoint: redisService.endpoint
        },
        backend: {
          host: 'localhost',
          port: backendService.final_external_port || 8010,
          internalPort: backendService.internal_port || 8010,
          endpoint: backendService.endpoint,
          apiDocs: backendService.api_docs,
          healthEndpoint: backendService.health_endpoint
        },
        mailhog: mailhogService ? {
          smtpHost: 'localhost',
          smtpPort: mailhogService.external_ports?.smtp || 1025,
          webUI: mailhogService.endpoints?.web_ui || 'http://localhost:8025'
        } : {
          smtpHost: 'localhost',
          smtpPort: 1025,
          webUI: 'http://localhost:8025'
        },
        environment: runtimeConfig.environment || 'development',
        projectName: runtimeConfig.project_name || 'task-manager-mvp'
      };
    } catch (error) {
      console.warn('Could not load runtime-infrastructure.json, using environment variables', error);
      // Fallback to environment variables
      this.loadFromEnvironment();
    }
  }

  private loadFromEnvironment(): void {
    this.config = {
      postgres: {
        host: process.env.DATABASE_HOST || 'localhost',
        port: parseInt(process.env.DATABASE_PORT || '5433', 10),
        username: process.env.DATABASE_USER || 'taskmanager_user',
        password: process.env.DATABASE_PASSWORD || 'taskmanager_pass',
        database: process.env.DATABASE_NAME || 'taskmanager_dev',
        endpoint: `postgresql://${process.env.DATABASE_USER}@${process.env.DATABASE_HOST}:${process.env.DATABASE_PORT}/${process.env.DATABASE_NAME}`
      },
      redis: {
        host: process.env.REDIS_HOST || 'localhost',
        port: parseInt(process.env.REDIS_PORT || '6380', 10),
        endpoint: `redis://${process.env.REDIS_HOST}:${process.env.REDIS_PORT}`
      },
      backend: {
        host: process.env.HOST || 'localhost',
        port: parseInt(process.env.PORT || '8010', 10),
        internalPort: parseInt(process.env.PORT || '8010', 10),
        endpoint: `http://${process.env.HOST || 'localhost'}:${process.env.PORT || '8010'}`,
        apiDocs: `http://${process.env.HOST || 'localhost'}:${process.env.PORT || '8010'}/api/docs`,
        healthEndpoint: `http://${process.env.HOST || 'localhost'}:${process.env.PORT || '8010'}/health`
      },
      mailhog: {
        smtpHost: process.env.SMTP_HOST || 'localhost',
        smtpPort: parseInt(process.env.SMTP_PORT || '1025', 10),
        webUI: process.env.MAILHOG_WEB_UI || 'http://localhost:8025'
      },
      environment: process.env.NODE_ENV || 'development',
      projectName: 'task-manager-mvp'
    };
  }

  get postgres(): PostgresConfig {
    return this.config.postgres;
  }

  get redis(): RedisConfig {
    return this.config.redis;
  }

  get backend(): BackendConfig {
    return this.config.backend;
  }

  get mailhog(): MailhogConfig {
    return this.config.mailhog;
  }

  get environment(): string {
    return this.config.environment;
  }

  get projectName(): string {
    return this.config.projectName;
  }

  get isDevelopment(): boolean {
    return this.config.environment === 'development';
  }

  get isProduction(): boolean {
    return this.config.environment === 'production';
  }

  getAll(): RuntimeInfrastructure {
    return { ...this.config };
  }
}