import axios, { AxiosError, AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';
import runtimeConfig from '@/config/runtime';

// Create axios instance with default config
const api: AxiosInstance = axios.create({
  baseURL: runtimeConfig.api.baseUrl,
  timeout: runtimeConfig.api.timeout,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Token refresh promise to prevent multiple simultaneous refresh attempts
let refreshPromise: Promise<string> | null = null;

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(runtimeConfig.auth.tokenKey);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle token refresh
api.interceptors.response.use(
  (response: AxiosResponse) => {
    return response;
  },
  async (error: AxiosError) => {
    const originalRequest = error.config as AxiosRequestConfig & { _retry?: boolean };

    // If the error is 401 and we haven't already tried to refresh
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      // If we're already refreshing, wait for it
      if (refreshPromise) {
        try {
          await refreshPromise;
          return api(originalRequest);
        } catch (refreshError) {
          return Promise.reject(refreshError);
        }
      }

      // Start refresh process
      const refreshToken = localStorage.getItem(runtimeConfig.auth.refreshTokenKey);
      if (refreshToken) {
        refreshPromise = refreshAccessToken(refreshToken);
        
        try {
          const newToken = await refreshPromise;
          localStorage.setItem(runtimeConfig.auth.tokenKey, newToken);
          
          // Retry original request with new token
          if (originalRequest.headers) {
            originalRequest.headers.Authorization = `Bearer ${newToken}`;
          }
          
          return api(originalRequest);
        } catch (refreshError) {
          // Refresh failed, redirect to login
          handleAuthError();
          return Promise.reject(refreshError);
        } finally {
          refreshPromise = null;
        }
      } else {
        // No refresh token, redirect to login
        handleAuthError();
      }
    }

    return Promise.reject(error);
  }
);

// Function to refresh access token
async function refreshAccessToken(refreshToken: string): Promise<string> {
  try {
    const response = await axios.post(`${runtimeConfig.api.baseUrl}/auth/refresh`, {
      refreshToken,
    });
    
    const { accessToken, refreshToken: newRefreshToken } = response.data;
    
    // Update refresh token if provided
    if (newRefreshToken) {
      localStorage.setItem(runtimeConfig.auth.refreshTokenKey, newRefreshToken);
    }
    
    return accessToken;
  } catch (error) {
    throw error;
  }
}

// Handle authentication errors
function handleAuthError() {
  // Clear tokens
  localStorage.removeItem(runtimeConfig.auth.tokenKey);
  localStorage.removeItem(runtimeConfig.auth.refreshTokenKey);
  
  // Redirect to login if not already there
  if (window.location.pathname !== '/login') {
    window.location.href = '/login';
  }
}

export default api;

// Export typed API methods
export const apiClient = {
  get: <T = any>(url: string, config?: AxiosRequestConfig) => 
    api.get<T>(url, config),
    
  post: <T = any>(url: string, data?: any, config?: AxiosRequestConfig) => 
    api.post<T>(url, data, config),
    
  put: <T = any>(url: string, data?: any, config?: AxiosRequestConfig) => 
    api.put<T>(url, data, config),
    
  patch: <T = any>(url: string, data?: any, config?: AxiosRequestConfig) => 
    api.patch<T>(url, data, config),
    
  delete: <T = any>(url: string, config?: AxiosRequestConfig) => 
    api.delete<T>(url, config),
};
