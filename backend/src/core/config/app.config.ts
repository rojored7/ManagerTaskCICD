import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { RuntimeInfrastructureConfig } from './runtime-infrastructure.config';
import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import * as path from 'path';

@Injectable()
export class AppConfig {
  constructor(
    private readonly configService: ConfigService,
    private readonly runtimeConfig: RuntimeInfrastructureConfig
  ) {}

  // Database configuration
  get databaseConfig(): TypeOrmModuleOptions {
    const postgresConfig = this.runtimeConfig.postgres;

    return {
      type: 'postgres',
      host: postgresConfig.host,
      port: postgresConfig.port,
      username: postgresConfig.username,
      password: postgresConfig.password,
      database: postgresConfig.database,
      entities: [path.join(__dirname, '../../**/*.entity{.ts,.js}')],
      migrations: [path.join(__dirname, '../../database/migrations/*{.ts,.js}')],
      synchronize: false, // Never true in production!
      autoLoadEntities: true,
      logging: this.runtimeConfig.isDevelopment,
      poolSize: 10,
      extra: {
        max: 10,
        connectionTimeoutMillis: 10000
      }
    };
  }

  // Redis configuration
  get redisConfig() {
    return {
      host: this.runtimeConfig.redis.host,
      port: this.runtimeConfig.redis.port,
      password: this.configService.get<string>('REDIS_PASSWORD'),
      db: 0,
      keyPrefix: 'taskmanager:',
      retryStrategy: (times: number) => Math.min(times * 50, 2000)
    };
  }

  // JWT configuration
  get jwtConfig() {
    return {
      accessSecret: this.configService.get<string>('JWT_ACCESS_SECRET', 'default-access-secret-change-in-production'),
      refreshSecret: this.configService.get<string>('JWT_REFRESH_SECRET', 'default-refresh-secret-change-in-production'),
      accessExpiresIn: '15m',
      refreshExpiresIn: '7d'
    };
  }

  // Email configuration
  get emailConfig() {
    if (this.runtimeConfig.isDevelopment) {
      // Use Mailhog in development
      return {
        provider: 'smtp',
        host: this.runtimeConfig.mailhog.smtpHost,
        port: this.runtimeConfig.mailhog.smtpPort,
        secure: false,
        auth: null,
        from: this.configService.get<string>('EMAIL_FROM', 'noreply@taskmanager.com'),
        webUI: this.runtimeConfig.mailhog.webUI
      };
    } else {
      // Use configured email provider in production
      return {
        provider: this.configService.get<string>('EMAIL_PROVIDER', 'smtp'),
        host: this.configService.get<string>('EMAIL_HOST'),
        port: parseInt(this.configService.get<string>('EMAIL_PORT', '587'), 10),
        secure: this.configService.get<boolean>('EMAIL_SECURE', false),
        auth: {
          user: this.configService.get<string>('EMAIL_USER'),
          pass: this.configService.get<string>('EMAIL_PASSWORD')
        },
        from: this.configService.get<string>('EMAIL_FROM', 'noreply@taskmanager.com')
      };
    }
  }

  // Application configuration
  get appConfig() {
    return {
      port: this.runtimeConfig.backend.port,
      host: this.runtimeConfig.backend.host,
      environment: this.runtimeConfig.environment,
      projectName: this.runtimeConfig.projectName,
      apiPrefix: 'api',
      corsOrigins: this.getCorsOrigins(),
      rateLimit: {
        windowMs: 15 * 60 * 1000, // 15 minutes
        max: 100 // limit each IP to 100 requests per windowMs
      }
    };
  }

  // Frontend URL configuration
  get frontendUrl(): string {
    return this.configService.get<string>('FRONTEND_URL', 'http://localhost:3010');
  }

  // Get CORS origins based on environment
  private getCorsOrigins(): string[] {
    const origins = [
      'http://localhost:3010', // Frontend
      'http://localhost:8090'  // Nginx proxy
    ];

    const additionalOrigins = this.configService.get<string>('CORS_ORIGINS', '');
    if (additionalOrigins) {
      origins.push(...additionalOrigins.split(','));
    }

    return origins;
  }

  // Security configuration
  get securityConfig() {
    return {
      bcryptRounds: 12,
      passwordMinLength: 8,
      passwordRequireUppercase: true,
      passwordRequireLowercase: true,
      passwordRequireNumbers: true,
      passwordRequireSpecial: true,
      maxLoginAttempts: 5,
      lockoutDuration: 30 * 60 * 1000, // 30 minutes
      sessionTimeout: 24 * 60 * 60 * 1000 // 24 hours
    };
  }

  // Subscription limits configuration
  get subscriptionLimits() {
    return {
      FREE: {
        maxTasks: 100,
        maxProjects: 3,
        maxTeamMembers: 1,
        storageLimit: 5 * 1024 * 1024 * 1024, // 5GB
        maxFileSize: 100 * 1024 * 1024 // 100MB
      },
      PREMIUM: {
        maxTasks: 1000,
        maxProjects: 20,
        maxTeamMembers: 10,
        storageLimit: 50 * 1024 * 1024 * 1024, // 50GB
        maxFileSize: 500 * 1024 * 1024 // 500MB
      },
      BUSINESS: {
        maxTasks: Infinity,
        maxProjects: Infinity,
        maxTeamMembers: 100,
        storageLimit: 500 * 1024 * 1024 * 1024, // 500GB
        maxFileSize: 2 * 1024 * 1024 * 1024 // 2GB
      }
    };
  }

  // Get configuration summary for logging
  getConfigSummary() {
    return {
      environment: this.runtimeConfig.environment,
      project: this.runtimeConfig.projectName,
      backend: {
        port: this.runtimeConfig.backend.port,
        endpoint: this.runtimeConfig.backend.endpoint
      },
      database: {
        host: this.runtimeConfig.postgres.host,
        port: this.runtimeConfig.postgres.port,
        database: this.runtimeConfig.postgres.database
      },
      redis: {
        host: this.runtimeConfig.redis.host,
        port: this.runtimeConfig.redis.port
      },
      email: this.runtimeConfig.isDevelopment ? {
        provider: 'mailhog',
        webUI: this.runtimeConfig.mailhog.webUI
      } : {
        provider: this.emailConfig.provider
      }
    };
  }
}