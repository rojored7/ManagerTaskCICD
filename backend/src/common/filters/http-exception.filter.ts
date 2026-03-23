import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { QueryFailedError, EntityNotFoundError } from 'typeorm';

/**
 * Error response interface
 */
interface ErrorResponse {
  statusCode: number;
  timestamp: string;
  path: string;
  method: string;
  message: string | string[];
  error?: string;
  requestId?: string;
  stack?: string;
}

/**
 * Global exception filter that handles all types of exceptions
 * and formats them into a consistent response structure
 */
@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    // Extract error details
    const { status, error, message, stack } = this.extractErrorDetails(exception);

    // Create error response
    const errorResponse: ErrorResponse = {
      statusCode: status,
      timestamp: new Date().toISOString(),
      path: request.url,
      method: request.method,
      message: this.formatMessage(message),
      error,
      requestId: request.headers['x-request-id'] as string,
    };

    // Include stack trace only in development
    if (process.env.NODE_ENV === 'development' && stack) {
      errorResponse.stack = stack;
    }

    // Log the error
    this.logError(exception, request, errorResponse);

    // Send response
    response.status(status).json(errorResponse);
  }

  /**
   * Extract error details from different types of exceptions
   */
  private extractErrorDetails(exception: unknown): {
    status: number;
    error: string;
    message: string | string[];
    stack?: string;
  } {
    // Handle HttpException
    if (exception instanceof HttpException) {
      const response = exception.getResponse();
      const status = exception.getStatus();
      const stack = exception.stack;

      if (typeof response === 'object' && response !== null) {
        const responseObj = response as any;
        return {
          status,
          error: responseObj.error || exception.name,
          message: responseObj.message || exception.message,
          stack,
        };
      }

      return {
        status,
        error: exception.name,
        message: exception.message,
        stack,
      };
    }

    // Handle TypeORM QueryFailedError (Database errors)
    if (exception instanceof QueryFailedError) {
      return {
        status: HttpStatus.BAD_REQUEST,
        error: 'Database Error',
        message: this.sanitizeDatabaseError(exception),
        stack: exception.stack,
      };
    }

    // Handle TypeORM EntityNotFoundError
    if (exception instanceof EntityNotFoundError) {
      return {
        status: HttpStatus.NOT_FOUND,
        error: 'Not Found',
        message: 'The requested resource was not found',
        stack: exception.stack,
      };
    }

    // Handle validation errors
    if (this.isValidationError(exception)) {
      const error = exception as any;
      return {
        status: HttpStatus.UNPROCESSABLE_ENTITY,
        error: 'Validation Error',
        message: error.errors || error.message || 'Validation failed',
        stack: error.stack,
      };
    }

    // Handle JWT errors
    if (this.isJwtError(exception)) {
      const error = exception as any;
      return {
        status: HttpStatus.UNAUTHORIZED,
        error: 'Authentication Error',
        message: this.sanitizeJwtError(error),
        stack: error.stack,
      };
    }

    // Handle other errors
    const error = exception as Error;
    return {
      status: HttpStatus.INTERNAL_SERVER_ERROR,
      error: 'Internal Server Error',
      message: process.env.NODE_ENV === 'production'
        ? 'An unexpected error occurred'
        : error.message || 'An unexpected error occurred',
      stack: error.stack,
    };
  }

  /**
   * Format message to ensure consistency
   */
  private formatMessage(message: string | string[]): string | string[] {
    if (Array.isArray(message)) {
      return message.map(msg => this.capitalizeFirst(msg));
    }
    return this.capitalizeFirst(message);
  }

  /**
   * Capitalize first letter of string
   */
  private capitalizeFirst(str: string): string {
    if (!str) return str;
    return str.charAt(0).toUpperCase() + str.slice(1);
  }

  /**
   * Sanitize database error messages to avoid leaking sensitive information
   */
  private sanitizeDatabaseError(error: QueryFailedError): string {
    const message = error.message.toLowerCase();

    // Handle unique constraint violations
    if (message.includes('duplicate key') || message.includes('unique constraint')) {
      if (message.includes('email')) {
        return 'An account with this email already exists';
      }
      if (message.includes('username')) {
        return 'This username is already taken';
      }
      return 'This record already exists';
    }

    // Handle foreign key violations
    if (message.includes('foreign key')) {
      return 'Related record not found or cannot be deleted';
    }

    // Handle not null violations
    if (message.includes('not null') || message.includes('cannot be null')) {
      return 'Required field is missing';
    }

    // Handle invalid input
    if (message.includes('invalid input')) {
      return 'Invalid input provided';
    }

    // Default message for production
    if (process.env.NODE_ENV === 'production') {
      return 'Database operation failed';
    }

    // Return original message in development
    return error.message;
  }

  /**
   * Sanitize JWT error messages
   */
  private sanitizeJwtError(error: any): string {
    const message = error.message?.toLowerCase() || '';

    if (message.includes('expired')) {
      return 'Token has expired';
    }
    if (message.includes('malformed') || message.includes('invalid')) {
      return 'Invalid token';
    }
    if (message.includes('no auth token')) {
      return 'No authentication token provided';
    }

    return 'Authentication failed';
  }

  /**
   * Check if error is a validation error
   */
  private isValidationError(exception: unknown): boolean {
    const error = exception as any;
    return error.name === 'ValidationError' ||
           error.name === 'ValidatorError' ||
           (error.errors && Array.isArray(error.errors));
  }

  /**
   * Check if error is a JWT error
   */
  private isJwtError(exception: unknown): boolean {
    const error = exception as any;
    return error.name === 'JsonWebTokenError' ||
           error.name === 'TokenExpiredError' ||
           error.name === 'NotBeforeError';
  }

  /**
   * Log errors with appropriate severity
   */
  private logError(
    exception: unknown,
    request: Request,
    errorResponse: ErrorResponse,
  ): void {
    const logContext = {
      requestId: errorResponse.requestId,
      method: request.method,
      path: request.url,
      statusCode: errorResponse.statusCode,
      userAgent: request.headers['user-agent'],
      ip: request.ip,
      userId: (request as any).user?.sub,
    };

    // Log based on status code
    if (errorResponse.statusCode >= 500) {
      this.logger.error(
        `${errorResponse.message}`,
        (exception as Error).stack,
        JSON.stringify(logContext),
      );
    } else if (errorResponse.statusCode >= 400) {
      this.logger.warn(
        `${errorResponse.message}`,
        JSON.stringify(logContext),
      );
    } else {
      this.logger.log(
        `${errorResponse.message}`,
        JSON.stringify(logContext),
      );
    }
  }
}