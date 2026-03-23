import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService as NestJwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { RedisService } from '@/modules/common/infrastructure/redis/redis.service';
import { AppConfig } from '@/core/config/app.config';

export interface JwtPayload {
  sub: string; // user id
  email: string;
  type: 'access' | 'refresh';
  iat?: number;
  exp?: number;
}

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

@Injectable()
export class JwtService {
  private readonly accessTokenSecret: string;
  private readonly refreshTokenSecret: string;
  private readonly accessTokenExpiry: string;
  private readonly refreshTokenExpiry: string;

  constructor(
    private readonly jwtService: NestJwtService,
    private readonly configService: ConfigService,
    private readonly redisService: RedisService,
    private readonly appConfig: AppConfig
  ) {
    const jwtConfig = this.appConfig.jwtConfig;
    this.accessTokenSecret = jwtConfig.accessSecret;
    this.refreshTokenSecret = jwtConfig.refreshSecret;
    this.accessTokenExpiry = jwtConfig.accessExpiresIn;
    this.refreshTokenExpiry = jwtConfig.refreshExpiresIn;
  }

  /**
   * Generate access token for a user
   */
  generateAccessToken(userId: string, email: string): string {
    const payload: JwtPayload = {
      sub: userId,
      email,
      type: 'access'
    };

    return this.jwtService.sign(payload, {
      secret: this.accessTokenSecret,
      expiresIn: this.accessTokenExpiry
    });
  }

  /**
   * Generate refresh token for a user
   */
  generateRefreshToken(userId: string, email: string): string {
    const payload: JwtPayload = {
      sub: userId,
      email,
      type: 'refresh'
    };

    const token = this.jwtService.sign(payload, {
      secret: this.refreshTokenSecret,
      expiresIn: this.refreshTokenExpiry
    });

    // Store refresh token in Redis with user ID as key
    this.storeRefreshToken(userId, token).catch(error => {
      console.error('Failed to store refresh token in Redis:', error);
    });

    return token;
  }

  /**
   * Generate both access and refresh tokens
   */
  generateTokenPair(userId: string, email: string): TokenPair {
    return {
      accessToken: this.generateAccessToken(userId, email),
      refreshToken: this.generateRefreshToken(userId, email)
    };
  }

  /**
   * Validate access token
   */
  async validateAccessToken(token: string): Promise<JwtPayload> {
    try {
      const payload = this.jwtService.verify<JwtPayload>(token, {
        secret: this.accessTokenSecret
      });

      if (payload.type !== 'access') {
        throw new UnauthorizedException('Invalid token type');
      }

      // Check if user's tokens have been revoked (blacklisted)
      const isBlacklisted = await this.isTokenBlacklisted(payload.sub, token);
      if (isBlacklisted) {
        throw new UnauthorizedException('Token has been revoked');
      }

      return payload;
    } catch (error) {
      if (error.name === 'TokenExpiredError') {
        throw new UnauthorizedException('Access token has expired');
      }
      if (error.name === 'JsonWebTokenError') {
        throw new UnauthorizedException('Invalid access token');
      }
      throw error;
    }
  }

  /**
   * Validate refresh token
   */
  async validateRefreshToken(token: string): Promise<JwtPayload> {
    try {
      const payload = this.jwtService.verify<JwtPayload>(token, {
        secret: this.refreshTokenSecret
      });

      if (payload.type !== 'refresh') {
        throw new UnauthorizedException('Invalid token type');
      }

      // Check if token exists in Redis (still valid)
      const storedTokens = await this.getStoredRefreshTokens(payload.sub);
      if (!storedTokens.includes(token)) {
        throw new UnauthorizedException('Refresh token has been revoked or is invalid');
      }

      return payload;
    } catch (error) {
      if (error.name === 'TokenExpiredError') {
        throw new UnauthorizedException('Refresh token has expired');
      }
      if (error.name === 'JsonWebTokenError') {
        throw new UnauthorizedException('Invalid refresh token');
      }
      throw error;
    }
  }

  /**
   * Refresh tokens using a valid refresh token
   */
  async refreshTokens(refreshToken: string): Promise<TokenPair> {
    const payload = await this.validateRefreshToken(refreshToken);

    // Revoke old refresh token
    await this.revokeRefreshToken(payload.sub, refreshToken);

    // Generate new token pair
    const newTokenPair = this.generateTokenPair(payload.sub, payload.email);

    return newTokenPair;
  }

  /**
   * Store refresh token in Redis
   */
  private async storeRefreshToken(userId: string, token: string): Promise<void> {
    const key = `refresh_tokens:${userId}`;

    // Get existing tokens
    const existingTokensJson = await this.redisService.get(key);
    const existingTokens: string[] = existingTokensJson
      ? JSON.parse(existingTokensJson)
      : [];

    // Add new token (keep max 5 tokens per user)
    existingTokens.push(token);
    if (existingTokens.length > 5) {
      existingTokens.shift(); // Remove oldest token
    }

    // Store updated tokens with expiry matching refresh token expiry (7 days)
    await this.redisService.set(
      key,
      JSON.stringify(existingTokens),
      7 * 24 * 60 * 60 // 7 days in seconds
    );
  }

  /**
   * Get stored refresh tokens for a user
   */
  private async getStoredRefreshTokens(userId: string): Promise<string[]> {
    const key = `refresh_tokens:${userId}`;
    const tokensJson = await this.redisService.get(key);

    if (!tokensJson) {
      return [];
    }

    try {
      return JSON.parse(tokensJson);
    } catch {
      return [];
    }
  }

  /**
   * Revoke a specific refresh token
   */
  async revokeRefreshToken(userId: string, token: string): Promise<void> {
    const key = `refresh_tokens:${userId}`;
    const existingTokens = await this.getStoredRefreshTokens(userId);

    const updatedTokens = existingTokens.filter(t => t !== token);

    if (updatedTokens.length > 0) {
      await this.redisService.set(
        key,
        JSON.stringify(updatedTokens),
        7 * 24 * 60 * 60
      );
    } else {
      await this.redisService.del(key);
    }
  }

  /**
   * Revoke all refresh tokens for a user (logout from all devices)
   */
  async revokeAllRefreshTokens(userId: string): Promise<void> {
    const key = `refresh_tokens:${userId}`;
    await this.redisService.del(key);
  }

  /**
   * Blacklist an access token (for immediate logout)
   */
  async blacklistAccessToken(userId: string, token: string): Promise<void> {
    const key = `blacklist:${userId}:${token}`;
    // Set with TTL matching the original token expiry (15 minutes)
    await this.redisService.set(key, '1', 15 * 60);
  }

  /**
   * Check if a token is blacklisted
   */
  private async isTokenBlacklisted(userId: string, token: string): Promise<boolean> {
    const key = `blacklist:${userId}:${token}`;
    const result = await this.redisService.get(key);
    return result === '1';
  }

  /**
   * Decode token without verification (useful for getting payload from expired tokens)
   */
  decodeToken(token: string): JwtPayload | null {
    try {
      return this.jwtService.decode(token) as JwtPayload;
    } catch {
      return null;
    }
  }

  /**
   * Get token expiry time
   */
  getTokenExpiry(token: string): Date | null {
    const decoded = this.decodeToken(token);
    if (!decoded || !decoded.exp) {
      return null;
    }
    return new Date(decoded.exp * 1000);
  }

  /**
   * Check if token is expired
   */
  isTokenExpired(token: string): boolean {
    const expiry = this.getTokenExpiry(token);
    if (!expiry) {
      return true;
    }
    return expiry < new Date();
  }
}