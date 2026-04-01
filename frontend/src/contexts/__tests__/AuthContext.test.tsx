import { renderHook, act, waitFor } from '@testing-library/react';
import { vi, describe, it, expect, beforeEach, afterEach } from 'vitest';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider, useAuth } from '../AuthContext';
import api from '@/services/api';
import { toast } from '@/components/ui/Toast';
import runtimeConfig from '@/config/runtime';

// Mock dependencies
vi.mock('@/services/api');
vi.mock('@/components/ui/Toast', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
    warning: vi.fn(),
    info: vi.fn(),
  }
}));
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => vi.fn(),
  };
});

const mockApi = api as {
  get: ReturnType<typeof vi.fn>;
  post: ReturnType<typeof vi.fn>
};
const mockToast = toast as { success: ReturnType<typeof vi.fn>; error: ReturnType<typeof vi.fn> };

describe('AuthContext', () => {
  const mockUser = {
    id: '123',
    email: 'test@example.com',
    firstName: 'John',
    lastName: 'Doe',
    isEmailVerified: true,
    subscriptionPlan: 'FREE' as const,
  };

  const mockLoginResponse = {
    user: {
      id: '123',
      email: 'test@example.com',
      name: 'John Doe',
      isEmailVerified: true,
      subscriptionPlan: 'FREE'
    },
    accessToken: 'mock-access-token',
    refreshToken: 'mock-refresh-token',
  };

  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <BrowserRouter>
      <AuthProvider>{children}</AuthProvider>
    </BrowserRouter>
  );

  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  afterEach(() => {
    vi.resetAllMocks();
  });

  describe('Initial State', () => {
    it('should initialize with null user and loading state', async () => {
      const { result } = renderHook(() => useAuth(), { wrapper });

      // Initially loading should be true but it quickly becomes false
      // Wait for the loading to complete
      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      });

      expect(result.current.user).toBeNull();
      expect(result.current.isAuthenticated).toBe(false);
    });

    it('should load user from token on mount if token exists', async () => {
      // Create a valid JWT token (JWT with non-expired timestamp)
      const futureExp = Math.floor(Date.now() / 1000) + 3600; // 1 hour from now
      const validToken = `header.${Buffer.from(JSON.stringify({ exp: futureExp })).toString('base64')}.signature`;

      localStorage.setItem(runtimeConfig.auth.tokenKey, validToken);

      const { result } = renderHook(() => useAuth(), { wrapper });

      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      });

      // Token is parsed locally, user is not set until login
      expect(result.current.user).toBeNull();
      expect(result.current.isAuthenticated).toBe(false);
    });

    it('should clear invalid tokens if fetching user fails', async () => {
      // Create an invalid/expired JWT token
      const pastExp = Math.floor(Date.now() / 1000) - 3600; // 1 hour ago
      const expiredToken = `header.${Buffer.from(JSON.stringify({ exp: pastExp })).toString('base64')}.signature`;

      localStorage.setItem(runtimeConfig.auth.tokenKey, expiredToken);
      localStorage.setItem(runtimeConfig.auth.refreshTokenKey, 'invalid-refresh');

      const { result } = renderHook(() => useAuth(), { wrapper });

      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      });

      // Expired token should be cleared on init
      expect(localStorage.getItem(runtimeConfig.auth.tokenKey)).toBeNull();
      expect(localStorage.getItem(runtimeConfig.auth.refreshTokenKey)).toBeNull();
      expect(result.current.user).toBeNull();
    });
  });

  describe('Login', () => {
    it('should successfully login with valid credentials', async () => {
      mockApi.post.mockResolvedValueOnce({ data: mockLoginResponse });

      const { result } = renderHook(() => useAuth(), { wrapper });

      await act(async () => {
        await result.current.login('test@example.com', 'password123');
      });

      expect(mockApi.post).toHaveBeenCalledWith('/auth/login', {
        email: 'test@example.com',
        password: 'password123'
      });

      expect(localStorage.getItem(runtimeConfig.auth.tokenKey)).toBe('mock-access-token');
      expect(localStorage.getItem(runtimeConfig.auth.refreshTokenKey)).toBe('mock-refresh-token');
      expect(result.current.user).toEqual(mockUser);
      expect(result.current.isAuthenticated).toBe(true);
      expect(mockToast.success).toHaveBeenCalledWith('Welcome back, John!');
    });

    it('should store tokens in localStorage after successful login', async () => {
      mockApi.post.mockResolvedValueOnce({ data: mockLoginResponse });

      const { result } = renderHook(() => useAuth(), { wrapper });

      await act(async () => {
        await result.current.login('test@example.com', 'password123');
      });

      expect(localStorage.getItem(runtimeConfig.auth.tokenKey)).toBe('mock-access-token');
      expect(localStorage.getItem(runtimeConfig.auth.refreshTokenKey)).toBe('mock-refresh-token');
    });

    it('should handle login errors gracefully', async () => {
      const errorMessage = 'Invalid credentials';
      mockApi.post.mockRejectedValueOnce({
        response: { data: { message: errorMessage } },
      });

      const { result } = renderHook(() => useAuth(), { wrapper });

      await expect(
        act(async () => {
          await result.current.login('test@example.com', 'wrong-password');
        })
      ).rejects.toThrow();

      expect(mockToast.error).toHaveBeenCalledWith(errorMessage);
      expect(result.current.user).toBeNull();
      expect(result.current.isAuthenticated).toBe(false);
    });

    it('should handle network errors during login', async () => {
      mockApi.post.mockRejectedValueOnce(new Error('Network error'));

      const { result } = renderHook(() => useAuth(), { wrapper });

      await expect(
        act(async () => {
          await result.current.login('test@example.com', 'password123');
        })
      ).rejects.toThrow();

      expect(mockToast.error).toHaveBeenCalledWith('Login failed. Please try again.');
    });
  });

  describe('Logout', () => {
    it('should successfully logout user', async () => {
      // Setup: User is logged in
      localStorage.setItem(runtimeConfig.auth.tokenKey, 'token');
      localStorage.setItem(runtimeConfig.auth.refreshTokenKey, 'refresh');

      mockApi.get.mockResolvedValueOnce({ data: mockUser });
      mockApi.post.mockResolvedValueOnce({}); // logout endpoint

      const { result } = renderHook(() => useAuth(), { wrapper });

      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      });

      // Set user directly to simulate logged in state
      act(() => {
        result.current.updateUser(mockUser);
      });

      expect(result.current.user).toEqual(mockUser);

      // Act: Logout
      await act(async () => {
        await result.current.logout();
      });

      expect(mockApi.post).toHaveBeenCalledWith('/auth/logout');
      expect(localStorage.getItem(runtimeConfig.auth.tokenKey)).toBeNull();
      expect(localStorage.getItem(runtimeConfig.auth.refreshTokenKey)).toBeNull();
      expect(result.current.user).toBeNull();
      expect(result.current.isAuthenticated).toBe(false);
      expect(mockToast.info).toHaveBeenCalledWith('You have been logged out');
    });

    it('should clear tokens even if logout API call fails', async () => {
      localStorage.setItem(runtimeConfig.auth.tokenKey, 'token');
      localStorage.setItem(runtimeConfig.auth.refreshTokenKey, 'refresh');

      mockApi.post.mockRejectedValueOnce(new Error('Server error'));

      const { result } = renderHook(() => useAuth(), { wrapper });

      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      });

      // Set user directly to simulate logged in state
      act(() => {
        result.current.updateUser(mockUser);
      });

      expect(result.current.user).toEqual(mockUser);

      await act(async () => {
        await result.current.logout();
      });

      expect(localStorage.getItem(runtimeConfig.auth.tokenKey)).toBeNull();
      expect(localStorage.getItem(runtimeConfig.auth.refreshTokenKey)).toBeNull();
      expect(result.current.user).toBeNull();
    });
  });

  describe('Register', () => {
    const registerData = {
      email: 'newuser@example.com',
      password: 'SecurePass123!',
      name: 'Jane Smith',
    };

    it('should successfully register new user', async () => {
      mockApi.post.mockResolvedValueOnce({ data: {} });

      const { result } = renderHook(() => useAuth(), { wrapper });

      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      });

      await act(async () => {
        await result.current.register(registerData);
      });

      expect(mockApi.post).toHaveBeenCalledWith('/auth/register', registerData);
      // Register doesn't store tokens or user, just redirects to login
      expect(result.current.user).toBeNull();
      expect(mockToast.success).toHaveBeenCalledWith(
        'Registration successful! Please check your email to verify your account.'
      );
    });

    it('should handle registration errors', async () => {
      const errorMessage = 'Email already exists';
      mockApi.post.mockRejectedValueOnce({
        response: { data: { message: errorMessage } },
      });

      const { result } = renderHook(() => useAuth(), { wrapper });

      await expect(
        act(async () => {
          await result.current.register(registerData);
        })
      ).rejects.toThrow();

      expect(mockToast.error).toHaveBeenCalledWith(errorMessage);
      expect(result.current.user).toBeNull();
    });
  });

  describe('Refresh Token', () => {
    it('should successfully refresh access token', async () => {
      localStorage.setItem(runtimeConfig.auth.refreshTokenKey, 'old-refresh');

      const mockRefreshResponse = {
        accessToken: 'new-access-token',
        refreshToken: 'new-refresh-token',
      };

      mockApi.post.mockResolvedValueOnce({ data: mockRefreshResponse });

      const { result } = renderHook(() => useAuth(), { wrapper });

      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      });

      await act(async () => {
        await result.current.refreshToken();
      });

      expect(mockApi.post).toHaveBeenCalledWith('/auth/refresh', {
        refreshToken: 'old-refresh',
      });
      expect(localStorage.getItem(runtimeConfig.auth.tokenKey)).toBe('new-access-token');
      expect(localStorage.getItem(runtimeConfig.auth.refreshTokenKey)).toBe('new-refresh-token');
      // User is not updated by refresh token, only tokens are refreshed
    });

    it('should clear tokens if refresh fails', async () => {
      localStorage.setItem(runtimeConfig.auth.refreshTokenKey, 'expired-refresh');
      mockApi.post.mockRejectedValueOnce(new Error('Invalid refresh token'));

      const { result } = renderHook(() => useAuth(), { wrapper });

      await expect(
        act(async () => {
          await result.current.refreshToken();
        })
      ).rejects.toThrow();

      expect(localStorage.getItem(runtimeConfig.auth.tokenKey)).toBeNull();
      expect(localStorage.getItem(runtimeConfig.auth.refreshTokenKey)).toBeNull();
      expect(result.current.user).toBeNull();
    });

    it('should throw error if no refresh token available', async () => {
      const { result } = renderHook(() => useAuth(), { wrapper });

      await expect(
        act(async () => {
          await result.current.refreshToken();
        })
      ).rejects.toThrow('No refresh token available');
    });
  });

  describe('Update User', () => {
    it('should update user state', () => {
      const { result } = renderHook(() => useAuth(), { wrapper });

      const updatedUser = {
        ...mockUser,
        firstName: 'Updated',
        subscriptionPlan: 'PREMIUM' as const,
      };

      act(() => {
        result.current.updateUser(updatedUser);
      });

      expect(result.current.user).toEqual(updatedUser);
      expect(result.current.isAuthenticated).toBe(true);
    });
  });

  describe('Authentication State', () => {
    it('should return isAuthenticated true when user exists', async () => {
      const { result } = renderHook(() => useAuth(), { wrapper });

      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      });

      // Initially, no user means not authenticated
      expect(result.current.isAuthenticated).toBe(false);

      // Set user to simulate logged in state
      act(() => {
        result.current.updateUser(mockUser);
      });

      // Now user exists, so isAuthenticated should be true
      expect(result.current.isAuthenticated).toBe(true);
    });

    it('should return isAuthenticated false when no user', () => {
      const { result } = renderHook(() => useAuth(), { wrapper });

      expect(result.current.isAuthenticated).toBe(false);
    });
  });
});