import { Global, Module } from '@nestjs/common';
import { ConfigModule as NestConfigModule } from '@nestjs/config';
import { RuntimeInfrastructureConfig } from './runtime-infrastructure.config';
import { AppConfig } from './app.config';

@Global()
@Module({
  imports: [
    NestConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env.local', '.env'],
      cache: true
    })
  ],
  providers: [RuntimeInfrastructureConfig, AppConfig],
  exports: [RuntimeInfrastructureConfig, AppConfig]
})
export class ConfigModule {}