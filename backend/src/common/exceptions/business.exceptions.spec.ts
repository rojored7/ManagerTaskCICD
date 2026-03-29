import { HttpStatus } from '@nestjs/common';
import {
  BusinessException,
  InvalidCredentialsException,
  EmailAlreadyExistsException,
  InvalidTokenException,
  ResourceNotFoundException,
  ValidationException,
} from './business.exceptions';

describe('Business Exceptions', () => {
  describe('BusinessException', () => {
    it('should create with default status code', () => {
      // Arrange & Act
      const exception = new BusinessException('Test error');

      // Assert
      expect(exception.getStatus()).toBe(HttpStatus.BAD_REQUEST);
      expect(exception.getResponse()).toEqual({
        statusCode: HttpStatus.BAD_REQUEST,
        message: 'Test error',
        error: 'Business Error',
      });
    });

    it('should create with custom status code', () => {
      // Arrange & Act
      const exception = new BusinessException(
        'Custom error',
        HttpStatus.FORBIDDEN,
      );

      // Assert
      expect(exception.getStatus()).toBe(HttpStatus.FORBIDDEN);
      expect(exception.getResponse()).toEqual({
        statusCode: HttpStatus.FORBIDDEN,
        message: 'Custom error',
        error: 'Business Error',
      });
    });
  });

  describe('InvalidCredentialsException', () => {
    it('should create with 401 Unauthorized status', () => {
      // Arrange & Act
      const exception = new InvalidCredentialsException();

      // Assert
      expect(exception.getStatus()).toBe(HttpStatus.UNAUTHORIZED);
      expect(exception.getResponse()).toEqual({
        statusCode: HttpStatus.UNAUTHORIZED,
        message: 'Invalid email or password',
        error: 'Business Error',
      });
    });

    it('should have correct message', () => {
      // Arrange & Act
      const exception = new InvalidCredentialsException();
      const response = exception.getResponse() as any;

      // Assert
      expect(response.message).toBe('Invalid email or password');
    });
  });

  describe('EmailAlreadyExistsException', () => {
    it('should create with 409 Conflict status', () => {
      // Arrange & Act
      const exception = new EmailAlreadyExistsException();

      // Assert
      expect(exception.getStatus()).toBe(HttpStatus.CONFLICT);
      expect(exception.getResponse()).toEqual({
        statusCode: HttpStatus.CONFLICT,
        message: 'Email already exists',
        error: 'Business Error',
      });
    });

    it('should have correct message', () => {
      // Arrange & Act
      const exception = new EmailAlreadyExistsException();
      const response = exception.getResponse() as any;

      // Assert
      expect(response.message).toBe('Email already exists');
    });
  });

  describe('InvalidTokenException', () => {
    it('should create with 401 Unauthorized status', () => {
      // Arrange & Act
      const exception = new InvalidTokenException();

      // Assert
      expect(exception.getStatus()).toBe(HttpStatus.UNAUTHORIZED);
      expect(exception.getResponse()).toEqual({
        statusCode: HttpStatus.UNAUTHORIZED,
        message: 'Invalid or expired token',
        error: 'Business Error',
      });
    });

    it('should have correct message', () => {
      // Arrange & Act
      const exception = new InvalidTokenException();
      const response = exception.getResponse() as any;

      // Assert
      expect(response.message).toBe('Invalid or expired token');
    });
  });

  describe('ResourceNotFoundException', () => {
    it('should create with 404 Not Found status', () => {
      // Arrange & Act
      const exception = new ResourceNotFoundException('User');

      // Assert
      expect(exception.getStatus()).toBe(HttpStatus.NOT_FOUND);
      expect(exception.getResponse()).toEqual({
        statusCode: HttpStatus.NOT_FOUND,
        message: 'User not found',
        error: 'Business Error',
      });
    });

    it('should format message with resource name', () => {
      // Arrange & Act
      const exception = new ResourceNotFoundException('Task');
      const response = exception.getResponse() as any;

      // Assert
      expect(response.message).toBe('Task not found');
    });

    it('should handle different resource types', () => {
      // Arrange
      const resources = ['Comment', 'File', 'Project'];

      // Act & Assert
      resources.forEach((resource) => {
        const exception = new ResourceNotFoundException(resource);
        const response = exception.getResponse() as any;
        expect(response.message).toBe(`${resource} not found`);
      });
    });
  });

  describe('ValidationException', () => {
    it('should create with 400 Bad Request status', () => {
      // Arrange & Act
      const exception = new ValidationException('Validation failed');

      // Assert
      expect(exception.getStatus()).toBe(HttpStatus.BAD_REQUEST);
      expect(exception.getResponse()).toEqual({
        statusCode: HttpStatus.BAD_REQUEST,
        message: 'Validation failed',
        error: 'Business Error',
      });
    });

    it('should preserve custom validation message', () => {
      // Arrange & Act
      const customMessage = 'Title must be at least 3 characters';
      const exception = new ValidationException(customMessage);
      const response = exception.getResponse() as any;

      // Assert
      expect(response.message).toBe(customMessage);
    });
  });

  describe('inheritance', () => {
    it('all custom exceptions should extend BusinessException', () => {
      // Arrange & Act
      const invalidCreds = new InvalidCredentialsException();
      const emailExists = new EmailAlreadyExistsException();
      const invalidToken = new InvalidTokenException();
      const resourceNotFound = new ResourceNotFoundException('Test');
      const validation = new ValidationException('Test');

      // Assert
      expect(invalidCreds).toBeInstanceOf(BusinessException);
      expect(emailExists).toBeInstanceOf(BusinessException);
      expect(invalidToken).toBeInstanceOf(BusinessException);
      expect(resourceNotFound).toBeInstanceOf(BusinessException);
      expect(validation).toBeInstanceOf(BusinessException);
    });
  });
});
