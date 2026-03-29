import { getDatabaseConfig } from './database.config';

describe('getDatabaseConfig', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    jest.resetModules();
    process.env = { ...originalEnv };
  });

  afterAll(() => {
    process.env = originalEnv;
  });

  describe('default configuration', () => {
    it('should return default postgres configuration', () => {
      // Arrange
      delete process.env.DB_HOST;
      delete process.env.DB_PORT;
      delete process.env.DB_USER;
      delete process.env.DB_PASSWORD;
      delete process.env.DB_NAME;
      delete process.env.NODE_ENV;

      // Act
      const config = getDatabaseConfig();

      // Assert
      expect(config.type).toBe('postgres');
      expect(config.host).toBe('localhost');
      expect(config.port).toBe(5434);
      expect(config.username).toBe('taskmanager_user');
      expect(config.password).toBe('taskmanager_dev_password_2024');
      expect(config.database).toBe('taskmanager_dev');
      expect(config.synchronize).toBe(true);
      expect(config.logging).toBe(false);
      expect(config.ssl).toBe(false);
    });

    it('should include entity patterns', () => {
      // Act
      const config = getDatabaseConfig();

      // Assert
      expect(config.entities).toBeDefined();
      expect(Array.isArray(config.entities)).toBe(true);
      expect(config.entities).toHaveLength(2);
      expect(config.entities![0]).toContain('*.entity');
      expect(config.entities![1]).toContain('*.orm-entity');
    });
  });

  describe('environment variable overrides', () => {
    it('should use DB_HOST from environment', () => {
      // Arrange
      process.env.DB_HOST = 'custom-host.example.com';

      // Act
      const config = getDatabaseConfig();

      // Assert
      expect(config.host).toBe('custom-host.example.com');
    });

    it('should use DB_PORT from environment', () => {
      // Arrange
      process.env.DB_PORT = '3306';

      // Act
      const config = getDatabaseConfig();

      // Assert
      expect(config.port).toBe(3306);
    });

    it('should parse DB_PORT as integer', () => {
      // Arrange
      process.env.DB_PORT = '9999';

      // Act
      const config = getDatabaseConfig();

      // Assert
      expect(config.port).toBe(9999);
      expect(typeof config.port).toBe('number');
    });

    it('should use DB_USER from environment', () => {
      // Arrange
      process.env.DB_USER = 'custom_user';

      // Act
      const config = getDatabaseConfig();

      // Assert
      expect(config.username).toBe('custom_user');
    });

    it('should use DB_PASSWORD from environment', () => {
      // Arrange
      process.env.DB_PASSWORD = 'secure_password_123';

      // Act
      const config = getDatabaseConfig();

      // Assert
      expect(config.password).toBe('secure_password_123');
    });

    it('should use DB_NAME from environment', () => {
      // Arrange
      process.env.DB_NAME = 'production_db';

      // Act
      const config = getDatabaseConfig();

      // Assert
      expect(config.database).toBe('production_db');
    });
  });

  describe('NODE_ENV configuration', () => {
    it('should disable synchronize in production', () => {
      // Arrange
      process.env.NODE_ENV = 'production';

      // Act
      const config = getDatabaseConfig();

      // Assert
      expect(config.synchronize).toBe(false);
    });

    it('should enable synchronize in development', () => {
      // Arrange
      process.env.NODE_ENV = 'development';

      // Act
      const config = getDatabaseConfig();

      // Assert
      expect(config.synchronize).toBe(true);
    });

    it('should enable synchronize when NODE_ENV not set', () => {
      // Arrange
      delete process.env.NODE_ENV;

      // Act
      const config = getDatabaseConfig();

      // Assert
      expect(config.synchronize).toBe(true);
    });

    it('should enable logging in development', () => {
      // Arrange
      process.env.NODE_ENV = 'development';

      // Act
      const config = getDatabaseConfig();

      // Assert
      expect(config.logging).toBe(true);
    });

    it('should disable logging in production', () => {
      // Arrange
      process.env.NODE_ENV = 'production';

      // Act
      const config = getDatabaseConfig();

      // Assert
      expect(config.logging).toBe(false);
    });

    it('should disable logging when NODE_ENV not set', () => {
      // Arrange
      delete process.env.NODE_ENV;

      // Act
      const config = getDatabaseConfig();

      // Assert
      expect(config.logging).toBe(false);
    });

    it('should enable SSL in production', () => {
      // Arrange
      process.env.NODE_ENV = 'production';

      // Act
      const config = getDatabaseConfig();

      // Assert
      expect(config.ssl).toEqual({ rejectUnauthorized: false });
    });

    it('should disable SSL in development', () => {
      // Arrange
      process.env.NODE_ENV = 'development';

      // Act
      const config = getDatabaseConfig();

      // Assert
      expect(config.ssl).toBe(false);
    });

    it('should disable SSL when NODE_ENV not set', () => {
      // Arrange
      delete process.env.NODE_ENV;

      // Act
      const config = getDatabaseConfig();

      // Assert
      expect(config.ssl).toBe(false);
    });
  });

  describe('combined environment configurations', () => {
    it('should apply all production settings', () => {
      // Arrange
      process.env.NODE_ENV = 'production';
      process.env.DB_HOST = 'prod-db.example.com';
      process.env.DB_PORT = '5432';
      process.env.DB_USER = 'prod_user';
      process.env.DB_PASSWORD = 'prod_secure_pass';
      process.env.DB_NAME = 'prod_database';

      // Act
      const config = getDatabaseConfig();

      // Assert
      expect(config.host).toBe('prod-db.example.com');
      expect(config.port).toBe(5432);
      expect(config.username).toBe('prod_user');
      expect(config.password).toBe('prod_secure_pass');
      expect(config.database).toBe('prod_database');
      expect(config.synchronize).toBe(false);
      expect(config.logging).toBe(false);
      expect(config.ssl).toEqual({ rejectUnauthorized: false });
    });

    it('should apply all development settings', () => {
      // Arrange
      process.env.NODE_ENV = 'development';
      process.env.DB_HOST = 'localhost';
      process.env.DB_PORT = '5433';
      process.env.DB_USER = 'dev_user';
      process.env.DB_PASSWORD = 'dev_pass';
      process.env.DB_NAME = 'dev_database';

      // Act
      const config = getDatabaseConfig();

      // Assert
      expect(config.host).toBe('localhost');
      expect(config.port).toBe(5433);
      expect(config.username).toBe('dev_user');
      expect(config.password).toBe('dev_pass');
      expect(config.database).toBe('dev_database');
      expect(config.synchronize).toBe(true);
      expect(config.logging).toBe(true);
      expect(config.ssl).toBe(false);
    });

    it('should handle test environment', () => {
      // Arrange
      process.env.NODE_ENV = 'test';

      // Act
      const config = getDatabaseConfig();

      // Assert
      expect(config.synchronize).toBe(true);
      expect(config.logging).toBe(false);
      expect(config.ssl).toBe(false);
    });
  });

  describe('configuration object structure', () => {
    it('should return TypeOrmModuleOptions compatible object', () => {
      // Act
      const config = getDatabaseConfig();

      // Assert
      expect(config).toHaveProperty('type');
      expect(config).toHaveProperty('host');
      expect(config).toHaveProperty('port');
      expect(config).toHaveProperty('username');
      expect(config).toHaveProperty('password');
      expect(config).toHaveProperty('database');
      expect(config).toHaveProperty('entities');
      expect(config).toHaveProperty('synchronize');
      expect(config).toHaveProperty('logging');
      expect(config).toHaveProperty('ssl');
    });

    it('should always return postgres type', () => {
      // Arrange
      process.env.NODE_ENV = 'production';

      // Act
      const config = getDatabaseConfig();

      // Assert
      expect(config.type).toBe('postgres');
    });
  });

  describe('edge cases', () => {
    it('should handle empty string environment variables', () => {
      // Arrange
      process.env.DB_HOST = '';
      process.env.DB_PORT = '';
      process.env.DB_USER = '';
      process.env.DB_PASSWORD = '';
      process.env.DB_NAME = '';

      // Act
      const config = getDatabaseConfig();

      // Assert
      expect(config.host).toBe('localhost');
      expect(config.port).toBe(5434);
      expect(config.username).toBe('taskmanager_user');
      expect(config.password).toBe('taskmanager_dev_password_2024');
      expect(config.database).toBe('taskmanager_dev');
    });

    it('should handle invalid port number gracefully', () => {
      // Arrange
      process.env.DB_PORT = 'invalid';

      // Act
      const config = getDatabaseConfig();

      // Assert
      expect(config.port).toBeNaN();
    });

    it('should handle very large port numbers', () => {
      // Arrange
      process.env.DB_PORT = '65535';

      // Act
      const config = getDatabaseConfig();

      // Assert
      expect(config.port).toBe(65535);
    });
  });
});
