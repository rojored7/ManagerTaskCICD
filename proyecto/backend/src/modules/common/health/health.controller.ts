import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';

@ApiTags('Health')
@Controller('health')
export class HealthController {
  constructor() {}

  @Get()
  @ApiOperation({ summary: 'Check application health' })
  @ApiResponse({ status: 200, description: 'Application is healthy' })
  @ApiResponse({ status: 503, description: 'Application is unhealthy' })
  check() {
    return {
      status: 'ok',
      info: {
        app: { status: 'up' },
        timestamp: new Date().toISOString(),
      },
      error: {},
      details: {},
    };
  }

  @Get('simple')
  @ApiOperation({ summary: 'Simple health check' })
  @ApiResponse({ status: 200, description: 'Service is up' })
  simpleCheck() {
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
      service: 'task-manager-api',
      version: '1.0.0',
    };
  }
}
