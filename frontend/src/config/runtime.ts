/**
 * Runtime Configuration
 * Centralizes all configuration for the frontend application
 * DO NOT hardcode critical values here - they should come from environment or infrastructure config
 */

interface RuntimeConfig {
  api: {
    baseUrl: string;
    timeout: number;
  };
  auth: {
    tokenKey: string;
    refreshTokenKey: string;
    tokenExpiry: number;
  };
  app: {
    name: string;
    version: string;
    environment: string;
  };
}

// Load configuration from environment variables and infrastructure config
const getApiBaseUrl = (): string => {
  // In development, Vite proxy handles /api routes
  // In production, this should come from environment variable
  if (import.meta.env.DEV) {
    return '/api';
  }
  
  // Production: Use environment variable or infrastructure config
  return import.meta.env.VITE_API_URL || 'http://localhost:8011/api';
};

export const runtimeConfig: RuntimeConfig = {
  api: {
    baseUrl: getApiBaseUrl(),
    timeout: 30000, // 30 seconds
  },
  auth: {
    tokenKey: 'accessToken',
    refreshTokenKey: 'refreshToken',
    tokenExpiry: 15 * 60 * 1000, // 15 minutes
  },
  app: {
    name: 'Task Manager',
    version: '1.0.0',
    environment: import.meta.env.MODE || 'development',
  },
};

export default runtimeConfig;
