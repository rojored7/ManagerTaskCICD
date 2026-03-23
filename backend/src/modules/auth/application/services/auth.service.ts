import { Injectable, Inject } from '@nestjs/common';
import { Result } from '../../../common/core/result';
import type { IUserRepository } from '../../../user/application/ports/user.repository.interface';
import { JwtService } from './jwt.service';
import { Email } from '../../../user/domain/value-objects/email.vo';
import { Password } from '../../../user/domain/value-objects/password.vo';
import { User } from '../../../user/domain/entities/user.entity';

export interface RegisterDto {
  email: string;
  password: string;
  name: string;
}

export interface LoginDto {
  email: string;
  password: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: {
    id: string;
    email: string;
    name: string;
  };
}

@Injectable()
export class AuthService {
  constructor(
    @Inject('IUserRepository')
    private readonly userRepository: IUserRepository,
    private readonly jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto): Promise<Result<User>> {
    try {
      // Validate email
      const emailOrError = Email.create(dto.email);
      if (emailOrError.isFailure) {
        return Result.fail<User>(emailOrError.error as string);
      }

      // Validate password
      const passwordOrError = Password.create(dto.password);
      if (passwordOrError.isFailure) {
        return Result.fail<User>(passwordOrError.error as string);
      }

      // Check if user already exists
      const email = emailOrError.getValue();
      const exists = await this.userRepository.exists(email);
      if (exists) {
        return Result.fail<User>('User with this email already exists');
      }

      // Create user
      const password = passwordOrError.getValue();
      const userOrError = User.create({
        email,
        password,
        name: dto.name,
      });

      if (userOrError.isFailure) {
        return Result.fail<User>(userOrError.error as string);
      }

      // Save user with hashed password
      const user = userOrError.getValue();
      const hashedPassword = await user.password.getHashedValue();
      const hashedPasswordResult = Password.createHashed(hashedPassword);

      if (hashedPasswordResult.isFailure) {
        return Result.fail<User>('Failed to hash password');
      }

      // Update user with hashed password
      user.updatePassword(hashedPasswordResult.getValue());

      const savedUser = await this.userRepository.save(user);

      return Result.ok<User>(savedUser);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      return Result.fail<User>(`Registration failed: ${errorMessage}`);
    }
  }

  async login(dto: LoginDto): Promise<Result<AuthResponse>> {
    try {
      // Find user by email
      const emailOrError = Email.create(dto.email);
      if (emailOrError.isFailure) {
        return Result.fail<AuthResponse>('Invalid credentials');
      }

      const email = emailOrError.getValue();
      const user = await this.userRepository.findByEmail(email);

      if (!user) {
        return Result.fail<AuthResponse>('Invalid credentials');
      }

      // Verify password
      const hashedPassword = await user.password.getHashedValue();
      const isValid = await user.password.comparePassword(
        dto.password,
        hashedPassword,
      );

      if (!isValid) {
        return Result.fail<AuthResponse>('Invalid credentials');
      }

      // Generate tokens
      const accessToken = this.jwtService.generateAccessToken(user.id);
      const refreshToken = this.jwtService.generateRefreshToken(user.id);

      return Result.ok<AuthResponse>({
        accessToken,
        refreshToken,
        user: {
          id: user.id,
          email: user.email.value,
          name: user.name,
        },
      });
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      return Result.fail<AuthResponse>(`Login failed: ${errorMessage}`);
    }
  }

  async logout(token: string): Promise<void> {
    await this.jwtService.revokeToken(token);
  }

  async validateUser(token: string): Promise<Result<User>> {
    try {
      const payload = await this.jwtService.verifyAccessToken(token);
      const user = await this.userRepository.findById(payload.userId);

      if (!user) {
        return Result.fail<User>('User not found');
      }

      return Result.ok<User>(user);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      return Result.fail<User>(`Invalid token: ${errorMessage}`);
    }
  }

  async refreshTokens(refreshToken: string): Promise<Result<AuthResponse>> {
    try {
      const payload = await this.jwtService.verifyRefreshToken(refreshToken);
      const user = await this.userRepository.findById(payload.userId);

      if (!user) {
        return Result.fail<AuthResponse>('User not found');
      }

      // Generate new tokens
      const newAccessToken = this.jwtService.generateAccessToken(user.id);
      const newRefreshToken = this.jwtService.generateRefreshToken(
        user.id,
      );

      return Result.ok<AuthResponse>({
        accessToken: newAccessToken,
        refreshToken: newRefreshToken,
        user: {
          id: user.id,
          email: user.email.value,
          name: user.name,
        },
      });
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      return Result.fail<AuthResponse>(
        `Token refresh failed: ${errorMessage}`,
      );
    }
  }
}
