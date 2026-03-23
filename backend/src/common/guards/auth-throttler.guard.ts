import { Injectable, ExecutionContext } from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';
import { Reflector } from '@nestjs/core';

/**
 * Custom throttler guard for authentication endpoints
 * Implements stricter rate limiting for sensitive auth operations
 */
@Injectable()
export class AuthThrottlerGuard extends ThrottlerGuard {
  constructor(reflector: Reflector) {
    super({} as any, {} as any, reflector);
  }

  /**
   * Get TTL (time to live) for different endpoints
   * @param context Execution context
   * @returns TTL in seconds
   */
  protected getTracker(context: ExecutionContext): string {
    const request = context.switchToHttp().getRequest();
    // Use IP address as tracker, can be extended to include user ID if authenticated
    return request.ip;
  }

  /**
   * Override to provide custom rate limits for auth endpoints
   */
  protected async shouldSkip(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const path = request.route?.path || request.url;

    // Health check endpoints should not be rate limited
    if (path?.includes('/health')) {
      return true;
    }

    // Skip rate limiting for internal health checks
    if (request.headers['user-agent']?.includes('HealthChecker')) {
      return true;
    }

    return false;
  }
}

/**
 * Strict throttler guard for authentication operations
 * 5 attempts per 15 minutes
 */
@Injectable()
export class LoginThrottlerGuard extends AuthThrottlerGuard {
  protected ttl = 900; // 15 minutes in seconds
  protected limit = 5; // 5 attempts per 15 minutes
}

/**
 * Password reset throttler guard
 * 3 attempts per hour
 */
@Injectable()
export class PasswordResetThrottlerGuard extends AuthThrottlerGuard {
  protected ttl = 3600; // 1 hour in seconds
  protected limit = 3; // 3 attempts per hour
}

/**
 * Registration throttler guard
 * 10 attempts per hour
 */
@Injectable()
export class RegistrationThrottlerGuard extends AuthThrottlerGuard {
  protected ttl = 3600; // 1 hour in seconds
  protected limit = 10; // 10 registrations per hour
}