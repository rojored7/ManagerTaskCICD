import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PassportModule } from '@nestjs/passport';
import { JwtModule as NestJwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';

// Entities
import { User } from '@/modules/user/domain/entities/user.entity';

// Services
import { AuthService } from './application/services/auth.service';
import { JwtService } from './application/services/jwt.service';
import { PasswordResetService } from './application/services/password-reset.service';
import { RegisterUserUseCase } from './application/use-cases/register-user.use-case';
import { EmailService } from '@/modules/common/application/services/email.service';
import { RedisService } from '@/modules/common/infrastructure/redis/redis.service';

// Controllers
import { AuthController } from './api/controllers/auth.controller';
import { PasswordResetController } from './api/controllers/password-reset.controller';
import { EmailVerificationController } from './api/controllers/email-verification.controller';

// Strategies and Guards
import { JwtStrategy } from './api/strategies/jwt.strategy';
import { JwtAuthGuard } from './api/guards/jwt-auth.guard';

@Module({
  imports: [
    TypeOrmModule.forFeature([User]),
    PassportModule.register({ defaultStrategy: 'jwt' }),
    NestJwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        secret: configService.get<string>('JWT_SECRET') || 'default-secret-key',
        signOptions: {
          expiresIn: configService.get<string>('JWT_EXPIRES_IN') || '15m',
        },
      }),
      inject: [ConfigService],
    }),
    ConfigModule,
  ],
  controllers: [
    AuthController,
    PasswordResetController,
    EmailVerificationController
  ],
  providers: [
    AuthService,
    JwtService,
    PasswordResetService,
    RegisterUserUseCase,
    EmailService,
    RedisService,
    JwtStrategy,
    JwtAuthGuard,
  ],
  exports: [
    AuthService,
    JwtService,
    JwtAuthGuard,
    JwtStrategy,
    PassportModule,
  ],
})
export class AuthModule {}