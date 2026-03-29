import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AuthController } from './api/controllers/auth.controller';
import { AuthService } from './application/services/auth.service';
import { JwtService } from './application/services/jwt.service';
import { JwtAuthGuard } from './api/guards/jwt-auth.guard';
import { UserModule } from '../user/user.module';
import { RedisService } from '../common/infrastructure/redis/redis.service';

@Module({
  imports: [
    PassportModule,
    ConfigModule,
    JwtModule.register({
      secret: process.env.JWT_SECRET || 'default-secret-change-in-production',
      signOptions: { expiresIn: '1h' },
    }),
    UserModule,
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    JwtService,
    JwtAuthGuard,
    ConfigService,
    RedisService,
  ],
  exports: [AuthService, JwtService, JwtAuthGuard],
})
export class AuthModule {}
