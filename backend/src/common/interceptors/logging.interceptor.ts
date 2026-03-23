import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  Logger,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';

/**
 * Logging interceptor that logs all incoming requests and outgoing responses
 * Also adds request ID for tracing
 */
@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger('HTTP');

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const ctx = context.switchToHttp();
    const request = ctx.getRequest<Request>();
    const response = ctx.getResponse<Response>();

    // Generate or extract request ID
    const requestId = (request.headers['x-request-id'] as string) || uuidv4();
    request.headers['x-request-id'] = requestId;
    response.setHeader('X-Request-Id', requestId);

    // Extract request metadata
    const { method, url, body, headers, ip, params, query } = request;
    const userAgent = headers['user-agent'] || '';
    const contentLength = headers['content-length'] || '0';
    const userId = (request as any).user?.sub || 'anonymous';

    // Log request
    const requestLog = {
      requestId,
      timestamp: new Date().toISOString(),
      method,
      url,
      params,
      query,
      ip,
      userId,
      userAgent,
      contentLength,
    };

    // Don't log sensitive data
    const sanitizedBody = this.sanitizeBody(url, body);
    if (sanitizedBody && Object.keys(sanitizedBody).length > 0) {
      requestLog['body'] = sanitizedBody;
    }

    this.logger.log(`→ ${method} ${url}`, JSON.stringify(requestLog));

    const startTime = Date.now();

    return next.handle().pipe(
      tap((data) => {
        const endTime = Date.now();
        const responseTime = endTime - startTime;

        // Log response
        const responseLog = {
          requestId,
          timestamp: new Date().toISOString(),
          method,
          url,
          statusCode: response.statusCode,
          responseTime: `${responseTime}ms`,
          contentLength: response.get('content-length') || '0',
        };

        // Don't log response body by default (can be large)
        if (process.env.LOG_RESPONSE_BODY === 'true' && data) {
          responseLog['responsePreview'] = this.truncateResponse(data);
        }

        const emoji = this.getStatusEmoji(response.statusCode);
        this.logger.log(
          `← ${emoji} ${method} ${url} ${response.statusCode} ${responseTime}ms`,
          JSON.stringify(responseLog)
        );

        // Log slow requests
        if (responseTime > 1000) {
          this.logger.warn(
            `Slow request detected: ${method} ${url} took ${responseTime}ms`,
            { requestId, responseTime }
          );
        }
      }),
      catchError((error) => {
        const endTime = Date.now();
        const responseTime = endTime - startTime;

        // Log error
        const errorLog = {
          requestId,
          timestamp: new Date().toISOString(),
          method,
          url,
          error: error.message,
          statusCode: error.status || 500,
          responseTime: `${responseTime}ms`,
        };

        this.logger.error(
          `✖ ${method} ${url} ${error.status || 500} ${responseTime}ms`,
          JSON.stringify(errorLog)
        );

        throw error;
      })
    );
  }

  /**
   * Sanitize sensitive data from request body
   */
  private sanitizeBody(url: string, body: any): any {
    if (!body) return null;

    const sensitiveFields = [
      'password',
      'newPassword',
      'oldPassword',
      'confirmPassword',
      'token',
      'refreshToken',
      'accessToken',
      'apiKey',
      'secret',
      'creditCard',
      'cvv',
      'ssn',
    ];

    const sanitized = { ...body };

    for (const field of sensitiveFields) {
      if (sanitized[field]) {
        sanitized[field] = '***REDACTED***';
      }
    }

    // Special handling for auth endpoints
    if (url.includes('/auth/login') || url.includes('/auth/register')) {
      if (sanitized.email) {
        // Partially hide email
        const [localPart, domain] = sanitized.email.split('@');
        if (localPart && domain) {
          const hiddenLocal = localPart.substring(0, 2) + '***';
          sanitized.email = `${hiddenLocal}@${domain}`;
        }
      }
    }

    return sanitized;
  }

  /**
   * Truncate large response data for logging
   */
  private truncateResponse(data: any, maxLength = 500): any {
    const str = JSON.stringify(data);
    if (str.length <= maxLength) {
      return data;
    }

    return {
      preview: str.substring(0, maxLength),
      truncated: true,
      originalLength: str.length,
    };
  }

  /**
   * Get emoji for status code
   */
  private getStatusEmoji(statusCode: number): string {
    if (statusCode >= 200 && statusCode < 300) return '✓';
    if (statusCode >= 300 && statusCode < 400) return '→';
    if (statusCode >= 400 && statusCode < 500) return '⚠';
    if (statusCode >= 500) return '✖';
    return '•';
  }
}