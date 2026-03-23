import { HttpException, HttpStatus } from '@nestjs/common';

/**
 * Base class for business exceptions
 */
export abstract class BusinessException extends HttpException {
  constructor(message: string, statusCode: HttpStatus, error?: string) {
    super({ message, error: error || 'Business Error' }, statusCode);
  }
}

/**
 * Exception for when a resource is not found
 */
export class ResourceNotFoundException extends BusinessException {
  constructor(resource: string, identifier?: string | number) {
    const message = identifier
      ? `${resource} with identifier ${identifier} not found`
      : `${resource} not found`;
    super(message, HttpStatus.NOT_FOUND, 'Resource Not Found');
  }
}

/**
 * Exception for when a resource already exists
 */
export class ResourceAlreadyExistsException extends BusinessException {
  constructor(resource: string, field?: string) {
    const message = field
      ? `${resource} with this ${field} already exists`
      : `${resource} already exists`;
    super(message, HttpStatus.CONFLICT, 'Resource Conflict');
  }
}

/**
 * Exception for invalid business operations
 */
export class InvalidOperationException extends BusinessException {
  constructor(message: string) {
    super(message, HttpStatus.BAD_REQUEST, 'Invalid Operation');
  }
}

/**
 * Exception for unauthorized access attempts
 */
export class UnauthorizedAccessException extends BusinessException {
  constructor(message = 'You do not have permission to access this resource') {
    super(message, HttpStatus.FORBIDDEN, 'Unauthorized Access');
  }
}

/**
 * Exception for authentication failures
 */
export class AuthenticationFailedException extends BusinessException {
  constructor(message = 'Authentication failed') {
    super(message, HttpStatus.UNAUTHORIZED, 'Authentication Failed');
  }
}

/**
 * Exception for validation failures
 */
export class ValidationException extends BusinessException {
  constructor(errors: string[] | string) {
    const message = Array.isArray(errors) ? errors : [errors];
    super(message as any, HttpStatus.UNPROCESSABLE_ENTITY, 'Validation Failed');
  }
}

/**
 * Exception for rate limiting
 */
export class RateLimitExceededException extends BusinessException {
  constructor(message = 'Too many requests. Please try again later.') {
    super(message, HttpStatus.TOO_MANY_REQUESTS, 'Rate Limit Exceeded');
  }
}

/**
 * Exception for service unavailable
 */
export class ServiceUnavailableException extends BusinessException {
  constructor(service: string, message?: string) {
    const errorMessage = message || `${service} is currently unavailable. Please try again later.`;
    super(errorMessage, HttpStatus.SERVICE_UNAVAILABLE, 'Service Unavailable');
  }
}

/**
 * Exception for insufficient storage
 */
export class InsufficientStorageException extends BusinessException {
  constructor(message = 'Insufficient storage space available') {
    super(message, HttpStatus.INSUFFICIENT_STORAGE, 'Insufficient Storage');
  }
}

/**
 * Exception for expired resources
 */
export class ExpiredResourceException extends BusinessException {
  constructor(resource: string) {
    super(`${resource} has expired`, HttpStatus.GONE, 'Resource Expired');
  }
}

/**
 * Exception for locked resources
 */
export class ResourceLockedException extends BusinessException {
  constructor(resource: string, reason?: string) {
    const message = reason
      ? `${resource} is locked: ${reason}`
      : `${resource} is currently locked`;
    super(message, HttpStatus.LOCKED, 'Resource Locked');
  }
}

/**
 * Exception for payment required
 */
export class PaymentRequiredException extends BusinessException {
  constructor(message = 'Payment required to access this feature') {
    super(message, HttpStatus.PAYMENT_REQUIRED, 'Payment Required');
  }
}

/**
 * Exception for quota exceeded
 */
export class QuotaExceededException extends BusinessException {
  constructor(resource: string, limit?: number) {
    const message = limit
      ? `${resource} quota exceeded. Limit: ${limit}`
      : `${resource} quota exceeded`;
    super(message, HttpStatus.FORBIDDEN, 'Quota Exceeded');
  }
}

/**
 * Exception for invalid credentials
 */
export class InvalidCredentialsException extends AuthenticationFailedException {
  constructor() {
    super('Invalid email or password');
  }
}

/**
 * Exception for email not verified
 */
export class EmailNotVerifiedException extends BusinessException {
  constructor() {
    super(
      'Email address not verified. Please check your inbox for verification email.',
      HttpStatus.FORBIDDEN,
      'Email Not Verified'
    );
  }
}

/**
 * Exception for account locked
 */
export class AccountLockedException extends BusinessException {
  constructor(reason?: string, unlockTime?: Date) {
    let message = 'Account is locked';
    if (reason) {
      message += `: ${reason}`;
    }
    if (unlockTime) {
      message += `. Try again after ${unlockTime.toISOString()}`;
    }
    super(message, HttpStatus.FORBIDDEN, 'Account Locked');
  }
}

/**
 * Exception for invalid token
 */
export class InvalidTokenException extends BusinessException {
  constructor(tokenType = 'token') {
    super(`Invalid or expired ${tokenType}`, HttpStatus.BAD_REQUEST, 'Invalid Token');
  }
}

/**
 * Exception for expired token
 */
export class TokenExpiredException extends BusinessException {
  constructor(tokenType = 'token') {
    super(`${tokenType} has expired`, HttpStatus.UNAUTHORIZED, 'Token Expired');
  }
}