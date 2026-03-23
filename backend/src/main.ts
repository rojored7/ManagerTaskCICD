import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import * as fs from 'fs';
import * as path from 'path';
import * as helmet from 'helmet';
import * as compression from 'compression';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import { LoggingInterceptor } from './common/interceptors/logging.interceptor';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);

  // Get configuration service
  const configService = app.get(ConfigService);
  const port = configService.get<number>('app.port', 8010);
  const environment = configService.get<string>('app.environment', 'development');
  const corsOrigin = configService.get<string>('app.corsOrigin', 'http://localhost:3010');
  const apiPrefix = configService.get<string>('app.apiPrefix', 'api');

  // Set API prefix
  app.setGlobalPrefix(apiPrefix);

  // Security middleware
  // Helmet for security headers
  app.use(helmet({
    contentSecurityPolicy: environment === 'production' ? undefined : false,
    crossOriginEmbedderPolicy: false,
  }));

  // Compression middleware
  app.use(compression());

  // Enable CORS for frontend
  app.enableCors({
    origin: corsOrigin.split(','), // Support multiple origins separated by comma
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Request-Id'],
    exposedHeaders: ['X-Request-Id'],
    maxAge: 86400, // 24 hours
  });

  // Global exception filter
  app.useGlobalFilters(new HttpExceptionFilter());

  // Global logging interceptor
  app.useGlobalInterceptors(new LoggingInterceptor());

  // Global validation pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // Strip properties that don't have decorators
      forbidNonWhitelisted: true, // Throw error on non-whitelisted properties
      transform: true, // Transform payloads to DTO instances
      transformOptions: {
        enableImplicitConversion: true, // Enable implicit type conversion
      },
      validationError: {
        target: false, // Don't include target in error response
        value: false, // Don't include values in error response
      },
    }),
  );

  // Swagger API documentation (only in development)
  if (environment === 'development') {
    const config = new DocumentBuilder()
      .setTitle('Task Manager API')
      .setDescription('Task Manager Backend API Documentation')
      .setVersion('1.0')
      .addBearerAuth(
        {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          name: 'JWT',
          description: 'Enter JWT token',
          in: 'header',
        },
        'JWT-auth',
      )
      .addTag('auth', 'Authentication endpoints')
      .addTag('users', 'User management endpoints')
      .addTag('health', 'Health check endpoints')
      .build();

    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup(`${apiPrefix}/docs`, app, document, {
      swaggerOptions: {
        persistAuthorization: true,
        docExpansion: 'none',
        filter: true,
        showRequestDuration: true,
      },
    });
  }

  // Read runtime infrastructure if available
  try {
    const infrastructurePath = path.join(
      process.cwd(),
      '..',
      '.project-orchestration',
      'runtime-infrastructure.json',
    );

    if (fs.existsSync(infrastructurePath)) {
      const infrastructure = JSON.parse(fs.readFileSync(infrastructurePath, 'utf-8'));
      const backendService = infrastructure.services?.find(
        (s: any) => s.service_name === 'Backend API'
      );

      if (backendService) {
        console.log(`📋 Loaded configuration from runtime-infrastructure.json`);
        console.log(`   Backend port: ${backendService.final_external_port}`);
        console.log(`   Health endpoint: ${backendService.health_endpoint}`);
      }
    }
  } catch (error) {
    console.warn('Could not load runtime infrastructure:', error);
  }

  await app.listen(port);

  console.log(`🚀 Task Manager Backend is running`);
  console.log(`   Environment: ${environment}`);
  console.log(`   Port: ${port}`);
  console.log(`   URL: http://localhost:${port}`);
  console.log(`   API: http://localhost:${port}/${apiPrefix}`);
  console.log(`   Health: http://localhost:${port}/${apiPrefix}/health`);

  if (environment === 'development') {
    console.log(`   Docs: http://localhost:${port}/${apiPrefix}/docs`);
  }

  console.log(`   CORS origin: ${corsOrigin}`);
}

bootstrap();