/**
 * Environment Configuration
 * Type-safe access to environment variables
 */

// Environment helpers
export const isDevelopment = import.meta.env.DEV;
export const isProduction = import.meta.env.PROD;
export const mode = import.meta.env.MODE;

// Validated environment variables
export const env = {
  apiUrl: import.meta.env.VITE_API_URL || '',
  appName: import.meta.env.VITE_APP_NAME || 'Task Manager',
  appVersion: import.meta.env.VITE_APP_VERSION || '1.0.0',
  isDevelopment,
  isProduction,
  mode,
} as const;

export default env;
