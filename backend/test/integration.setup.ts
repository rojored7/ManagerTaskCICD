/**
 * Integration Test Setup
 * Sprint 2 - Phase 5.3: Backend Integration Testing
 *
 * Global setup for integration tests
 * - Sets environment variables
 * - Configures test database
 * - Sets up test timeouts
 */

// Set test environment
process.env.NODE_ENV = 'test';

// Database configuration for tests
process.env.DB_HOST = process.env.DB_HOST || 'localhost';
process.env.DB_PORT = process.env.DB_PORT || '5434';
process.env.DB_USER = process.env.DB_USER || 'taskmanager_user';
process.env.DB_PASSWORD =
  process.env.DB_PASSWORD || 'taskmanager_dev_password_2024';
process.env.DB_NAME = process.env.DB_NAME || 'taskmanager_test';

// Redis configuration (using mock)
process.env.REDIS_HOST = process.env.REDIS_HOST || 'localhost';
process.env.REDIS_PORT = process.env.REDIS_PORT || '6381';

// JWT configuration
process.env.JWT_ACCESS_SECRET =
  process.env.JWT_ACCESS_SECRET || 'test-secret-key-for-integration-tests';
process.env.JWT_ACCESS_EXPIRATION = process.env.JWT_ACCESS_EXPIRATION || '1d';
process.env.JWT_REFRESH_SECRET =
  process.env.JWT_REFRESH_SECRET ||
  'test-refresh-secret-key-for-integration-tests';
process.env.JWT_REFRESH_EXPIRATION = process.env.JWT_REFRESH_EXPIRATION || '7d';

// AWS S3 configuration (mock for tests)
process.env.AWS_REGION = process.env.AWS_REGION || 'us-east-1';
process.env.AWS_ACCESS_KEY_ID =
  process.env.AWS_ACCESS_KEY_ID || 'test-access-key';
process.env.AWS_SECRET_ACCESS_KEY =
  process.env.AWS_SECRET_ACCESS_KEY || 'test-secret-key';
process.env.S3_BUCKET_NAME = process.env.S3_BUCKET_NAME || 'test-bucket';

// Disable logging during tests for cleaner output
process.env.LOG_LEVEL = 'error';

// Increase Jest timeout for integration tests
jest.setTimeout(30000);

// Global test utilities
global.beforeAll(() => {
  console.log('🚀 Starting Integration Tests');
  console.log(
    `📊 Database: ${process.env.DB_NAME} on port ${process.env.DB_PORT}`,
  );
  console.log(`🔄 Redis: Mock implementation (in-memory)`);
  console.log('');
});

global.afterAll(() => {
  console.log('');
  console.log('✅ Integration Tests Completed');
});
