import {
  Controller,
  Post,
  Body,
  HttpCode,
  HttpStatus,
  UsePipes,
  ValidationPipe,
  BadRequestException,
  NotFoundException,
  Injectable
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '@/modules/user/domain/entities/user.entity';
import { Email } from '@/modules/user/domain/value-objects/email.vo';
import { EmailService } from '@/modules/common/application/services/email.service';
import { RedisService } from '@/modules/common/infrastructure/redis/redis.service';
import { VerifyEmailDto } from '../dto/verify-email.dto';
import { ResendVerificationDto } from '../dto/resend-verification.dto';
import * as crypto from 'crypto';

@ApiTags('Authentication')
@Controller('api/auth')
@Injectable()
export class EmailVerificationController {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly emailService: EmailService,
    private readonly redisService: RedisService
  ) {}

  @Post('verify-email')
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  @ApiOperation({ summary: 'Verify email with token' })
  @ApiResponse({ status: 200, description: 'Email verified successfully' })
  @ApiResponse({ status: 400, description: 'Invalid or expired token' })
  async verifyEmail(@Body() dto: VerifyEmailDto): Promise<{ message: string }> {
    const hashedToken = crypto.createHash('sha256').update(dto.token).digest('hex');
    const userId = await this.redisService.get(`email-verification:${hashedToken}`);

    if (!userId) {
      throw new BadRequestException('Invalid or expired verification token');
    }

    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    user.isEmailVerified = true;
    await this.userRepository.save(user);
    await this.redisService.del(`email-verification:${hashedToken}`);

    return { message: 'Email verified successfully. You can now login.' };
  }

  @Post('resend-verification')
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  @ApiOperation({ summary: 'Resend verification email' })
  @ApiResponse({ status: 200, description: 'Verification email sent' })
  async resendVerification(@Body() dto: ResendVerificationDto): Promise<{ message: string }> {
    const emailVo = new Email(dto.email);
    const user = await this.userRepository.findOne({
      where: { email: emailVo.getValue() }
    });

    if (!user) {
      // Don't reveal if user exists
      return { message: 'If your email exists, verification link has been sent.' };
    }

    if (user.isEmailVerified) {
      throw new BadRequestException('Email already verified');
    }

    // Generate new token
    const token = crypto.randomBytes(32).toString('hex');
    const hashedToken = crypto.createHash('sha256').update(token).digest('hex');
    await this.redisService.set(`email-verification:${hashedToken}`, user.id, 24 * 60 * 60);

    await this.emailService.sendVerificationEmail(dto.email, token, user.firstName);

    return { message: 'If your email exists, verification link has been sent.' };
  }
}