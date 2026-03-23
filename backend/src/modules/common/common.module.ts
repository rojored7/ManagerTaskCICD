import { Module, Global } from '@nestjs/common';
import { EmailService } from './application/services/email.service';
import { RedisService } from './infrastructure/redis/redis.service';
import { HealthModule } from './health/health.module';

@Global()
@Module({
  imports: [HealthModule],
  providers: [EmailService, RedisService],
  exports: [EmailService, RedisService],
})
export class CommonModule {}