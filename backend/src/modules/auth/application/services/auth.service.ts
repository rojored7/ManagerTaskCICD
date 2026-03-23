import { Injectable, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '@/modules/user/domain/entities/user.entity';
import { Email } from '@/modules/user/domain/value-objects/email.vo';
import { Password } from '@/modules/user/domain/value-objects/password.vo';
import { JwtService } from './jwt.service';

export interface LoginDto {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
  };
}

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly jwtService: JwtService
  ) {}

  async login(dto: LoginDto): Promise<AuthResponse> {
    // Find user by email
    const emailVo = new Email(dto.email);
    const user = await this.userRepository.findOne({
      where: { email: emailVo.getValue() }
    });

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Check if account is locked
    if (user.isAccountLocked()) {
      throw new UnauthorizedException('Account is locked due to too many failed attempts');
    }

    // Verify password
    const passwordVo = new Password(user.password);
    const isPasswordValid = await passwordVo.compare(dto.password);

    if (!isPasswordValid) {
      await user.incrementLoginAttempts();
      await this.userRepository.save(user);
      throw new UnauthorizedException('Invalid credentials');
    }

    // Check email verification
    if (!user.isEmailVerified) {
      throw new BadRequestException('Email not verified. Please check your inbox.');
    }

    // Reset login attempts on successful login
    user.resetLoginAttempts();
    user.updateLastLogin();
    await this.userRepository.save(user);

    // Generate tokens
    const accessToken = this.jwtService.generateAccessToken(user.id, user.email);
    const refreshToken = this.jwtService.generateRefreshToken(user.id, user.email);

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName
      }
    };
  }

  async logout(userId: string): Promise<void> {
    await this.jwtService.revokeAllRefreshTokens(userId);
  }

  async refreshTokens(refreshToken: string): Promise<{ accessToken: string; refreshToken: string }> {
    return await this.jwtService.refreshTokens(refreshToken);
  }

  async getCurrentUser(userId: string): Promise<User> {
    const user = await this.userRepository.findOne({
      where: { id: userId }
    });

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    return user;
  }
}