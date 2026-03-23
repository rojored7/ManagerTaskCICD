import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '@/modules/user/domain/entities/user.entity';
import { Email } from '@/modules/user/domain/value-objects/email.vo';
import { Password } from '@/modules/user/domain/value-objects/password.vo';
import { EmailService } from '@/modules/common/application/services/email.service';
import { RedisService } from '@/modules/common/infrastructure/redis/redis.service';
import * as crypto from 'crypto';

@Injectable()
export class PasswordResetService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly emailService: EmailService,
    private readonly redisService: RedisService
  ) {}

  async requestPasswordReset(email: string): Promise<void> {
    const emailVo = new Email(email);
    const user = await this.userRepository.findOne({
      where: { email: emailVo.getValue() }
    });

    // Don't reveal if user exists (security best practice)
    if (!user) {
      return; // Silently succeed
    }

    // Generate reset token
    const resetToken = crypto.randomBytes(32).toString('hex');
    const hashedToken = crypto.createHash('sha256').update(resetToken).digest('hex');

    // Store hashed token in Redis (expires in 1 hour)
    await this.redisService.set(
      `password-reset:${hashedToken}`,
      user.id,
      60 * 60 // 1 hour
    );

    // Send email
    await this.emailService.sendPasswordResetEmail(
      email,
      resetToken,
      user.firstName
    );
  }

  async resetPassword(token: string, newPassword: string): Promise<void> {
    // Hash token to match stored version
    const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

    // Get user ID from Redis
    const userId = await this.redisService.get(`password-reset:${hashedToken}`);

    if (!userId) {
      throw new BadRequestException('Invalid or expired reset token');
    }

    // Find user
    const user = await this.userRepository.findOne({
      where: { id: userId }
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Update password
    const passwordVo = await Password.create(newPassword);
    user.password = passwordVo.getHashedValue();
    await this.userRepository.save(user);

    // Delete used token
    await this.redisService.del(`password-reset:${hashedToken}`);
  }

  async verifyResetToken(token: string): Promise<boolean> {
    const hashedToken = crypto.createHash('sha256').update(token).digest('hex');
    const userId = await this.redisService.get(`password-reset:${hashedToken}`);
    return !!userId;
  }
}