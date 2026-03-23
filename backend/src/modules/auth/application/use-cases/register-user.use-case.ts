import { Injectable, ConflictException, InternalServerErrorException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User, SubscriptionPlan } from '@/modules/user/domain/entities/user.entity';
import { Email } from '@/modules/user/domain/value-objects/email.vo';
import { Password } from '@/modules/user/domain/value-objects/password.vo';
import { EmailService } from '@/modules/common/application/services/email.service';
import { AppConfig } from '@/core/config/app.config';
import { JwtService } from '../services/jwt.service';
import * as crypto from 'crypto';

export interface RegisterUserDto {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  language?: string;
  timezone?: string;
}

export interface RegisterUserResponse {
  user: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    subscriptionPlan: SubscriptionPlan;
    isEmailVerified: boolean;
  };
  tokens: {
    accessToken: string;
    refreshToken: string;
  };
}

@Injectable()
export class RegisterUserUseCase {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly emailService: EmailService,
    private readonly jwtService: JwtService,
    private readonly appConfig: AppConfig
  ) {}

  /**
   * Execute user registration
   */
  async execute(dto: RegisterUserDto): Promise<RegisterUserResponse> {
    try {
      // 1. Validate and create email value object
      let emailVo: Email;
      try {
        emailVo = Email.create(dto.email);
      } catch (error) {
        throw new ConflictException(error.message);
      }

      // 2. Check if email already exists
      const existingUser = await this.userRepository.findOne({
        where: { email: emailVo },
        withDeleted: true // Include soft-deleted users
      });

      if (existingUser) {
        if (existingUser.deletedAt) {
          throw new ConflictException(
            'This email was previously registered. Please contact support to reactivate your account.'
          );
        }
        throw new ConflictException('Email already registered');
      }

      // 3. Validate and hash password
      const passwordVo = await Password.create(dto.password);

      // 4. Create verification token
      const verificationToken = this.generateVerificationToken();

      // 5. Create user entity
      const user = this.userRepository.create({
        email: emailVo,
        password: passwordVo.getHashedValue(),
        firstName: dto.firstName,
        lastName: dto.lastName,
        subscriptionPlan: SubscriptionPlan.FREE,
        isEmailVerified: false,
        language: dto.language || 'en',
        timezone: dto.timezone || 'UTC',
        storageUsed: 0,
        loginAttempts: 0,
        preferences: {
          theme: 'light',
          notifications: {
            email: true,
            push: true,
            taskReminders: true,
            dailyDigest: false,
            weeklyReport: true
          },
          dateFormat: 'MM/DD/YYYY',
          timeFormat: '12',
          weekStartDay: 1, // Monday
          defaultView: 'list'
        }
      });

      // Set email verification token
      user.setEmailVerificationToken(verificationToken, 24); // 24 hours expiry

      // 6. Save user to database
      const savedUser = await this.userRepository.save(user);

      // 7. Generate JWT tokens
      const tokens = this.jwtService.generateTokenPair(
        savedUser.id,
        savedUser.email.getValue()
      );

      // Store refresh token
      savedUser.addRefreshToken(tokens.refreshToken);
      await this.userRepository.save(savedUser);

      // 8. Send verification email (async, don't wait)
      this.sendVerificationEmail(savedUser, verificationToken).catch(error => {
        console.error('Failed to send verification email:', error);
        // Don't fail the registration if email sending fails
      });

      // 9. Send welcome email after verification email
      setTimeout(() => {
        this.sendWelcomeEmail(savedUser).catch(error => {
          console.error('Failed to send welcome email:', error);
        });
      }, 2000); // Delay by 2 seconds

      // 10. Return response
      return {
        user: {
          id: savedUser.id,
          email: savedUser.email.getValue(),
          firstName: savedUser.firstName,
          lastName: savedUser.lastName,
          subscriptionPlan: savedUser.subscriptionPlan,
          isEmailVerified: savedUser.isEmailVerified
        },
        tokens
      };
    } catch (error) {
      // Handle specific database errors
      if (error.code === '23505') { // PostgreSQL unique violation
        throw new ConflictException('Email already registered');
      }

      // Re-throw known exceptions
      if (error instanceof ConflictException) {
        throw error;
      }

      // Log and throw generic error
      console.error('Registration failed:', error);
      throw new InternalServerErrorException('Registration failed. Please try again.');
    }
  }

  /**
   * Generate a secure verification token
   */
  private generateVerificationToken(): string {
    return crypto.randomBytes(32).toString('hex');
  }

  /**
   * Send verification email to user
   */
  private async sendVerificationEmail(user: User, token: string): Promise<void> {
    const verificationUrl = `${this.appConfig.frontendUrl}/verify-email?token=${token}&email=${encodeURIComponent(user.email.getValue())}`;

    await this.emailService.sendVerificationEmail({
      email: user.email.getValue(),
      firstName: user.firstName,
      verificationUrl,
      expiresIn: '24 hours'
    });
  }

  /**
   * Send welcome email to user
   */
  private async sendWelcomeEmail(user: User): Promise<void> {
    const loginUrl = `${this.appConfig.frontendUrl}/login`;

    await this.emailService.sendWelcomeEmail({
      email: user.email.getValue(),
      firstName: user.firstName,
      lastName: user.lastName,
      loginUrl
    });
  }

  /**
   * Validate registration data
   */
  validateRegistrationData(dto: RegisterUserDto): string[] {
    const errors: string[] = [];

    // Validate required fields
    if (!dto.email) {
      errors.push('Email is required');
    }
    if (!dto.password) {
      errors.push('Password is required');
    }
    if (!dto.firstName || dto.firstName.trim().length === 0) {
      errors.push('First name is required');
    }
    if (!dto.lastName || dto.lastName.trim().length === 0) {
      errors.push('Last name is required');
    }

    // Validate field lengths
    if (dto.firstName && dto.firstName.length > 100) {
      errors.push('First name cannot exceed 100 characters');
    }
    if (dto.lastName && dto.lastName.length > 100) {
      errors.push('Last name cannot exceed 100 characters');
    }

    // Validate timezone if provided
    if (dto.timezone) {
      // Use a fallback for older Node versions that don't support supportedValuesOf
      const validTimezones = ['UTC', 'America/New_York', 'America/Chicago', 'America/Denver', 'America/Los_Angeles',
                              'Europe/London', 'Europe/Paris', 'Europe/Berlin', 'Asia/Tokyo', 'Asia/Shanghai',
                              'Australia/Sydney', 'America/Toronto', 'America/Mexico_City', 'America/Sao_Paulo'];
      if (!validTimezones.includes(dto.timezone)) {
        errors.push('Invalid timezone');
      }
    }

    // Validate language if provided
    if (dto.language) {
      const supportedLanguages = ['en', 'es', 'fr', 'de', 'pt', 'it', 'zh', 'ja', 'ko'];
      if (!supportedLanguages.includes(dto.language)) {
        errors.push('Unsupported language');
      }
    }

    return errors;
  }
}