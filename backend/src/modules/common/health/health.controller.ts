import { Controller, Get } from '@nestjs/common';
import {
  HealthCheckService,
  HealthCheck,
  TypeOrmHealthIndicator,
  MemoryHealthIndicator,
  DiskHealthIndicator
} from '@nestjs/terminus';
import { ConfigService } from '@nestjs/config';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';

@ApiTags('health')
@Controller('health')
export class HealthController {
  constructor(
    private health: HealthCheckService,
    private db: TypeOrmHealthIndicator,
    private memory: MemoryHealthIndicator,
    private disk: DiskHealthIndicator,
    private configService: ConfigService,
  ) {}

  @Get()
  @HealthCheck()
  @ApiOperation({ summary: 'Health check endpoint' })
  @ApiResponse({ status: 200, description: 'The service is healthy' })
  @ApiResponse({ status: 503, description: 'The service is unhealthy' })
  async check() {
    const port = this.configService.get<number>('app.port', 8010);
    const environment = this.configService.get<string>('app.environment', 'development');

    const healthResult = await this.health.check([
      // Database health check
      () => this.db.pingCheck('database', { timeout: 1500 }),

      // Memory health check (heap must not exceed 500MB)
      () => this.memory.checkHeap('memory_heap', 500 * 1024 * 1024),

      // Memory RSS check (must not exceed 1GB)
      () => this.memory.checkRSS('memory_rss', 1024 * 1024 * 1024),

      // Disk health check (at least 10% free)
      () => this.disk.checkStorage('disk', {
        path: '/',
        thresholdPercent: 0.90
      }),
    ]);

    // Add additional metadata
    return {
      ...healthResult,
      port,
      environment,
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      version: '1.0.0',
    };
  }

  @Get('liveness')
  @ApiOperation({ summary: 'Liveness probe for Kubernetes' })
  @ApiResponse({ status: 200, description: 'Service is alive' })
  async liveness() {
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
    };
  }

  @Get('readiness')
  @HealthCheck()
  @ApiOperation({ summary: 'Readiness probe for Kubernetes' })
  @ApiResponse({ status: 200, description: 'Service is ready' })
  @ApiResponse({ status: 503, description: 'Service is not ready' })
  async readiness() {
    return this.health.check([
      // Only check database for readiness
      () => this.db.pingCheck('database', { timeout: 1500 }),
    ]);
  }
}