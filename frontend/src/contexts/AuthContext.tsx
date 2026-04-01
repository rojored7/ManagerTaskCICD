import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '@/services/api';
import { toast } from '@/components/ui/Toast';
import runtimeConfig from '@/config/runtime';

interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  isEmailVerified: boolean;
  subscriptionPlan: 'FREE' | 'PREMIUM' | 'BUSINESS';
}

interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  user: {
    id: string;
    email: string;
    name: string;
    isEmailVerified: boolean;
    subscriptionPlan: 'FREE' | 'PREMIUM' | 'BUSINESS';
  };
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  refreshToken: () => Promise<void>;
  updateUser: (user: User) => void;
}

interface RegisterData {
  email: string;
  password: string;
  name: string;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // Load user from token on mount
  useEffect(() => {
    const initAuth = async () => {
      try {
        const accessToken = localStorage.getItem(runtimeConfig.auth.tokenKey);
        if (accessToken) {
          // TODO: Backend needs /auth/me endpoint for token validation
          // For now, we'll just check if token exists
          // In a production app, we'd validate the token with the backend

          // Try to parse JWT to get basic user info (this is temporary)
          try {
            const tokenParts = accessToken.split('.');
            if (tokenParts.length === 3) {
              const payload = JSON.parse(atob(tokenParts[1]));
              // Check if token is expired
              if (payload.exp && payload.exp * 1000 < Date.now()) {
                throw new Error('Token expired');
              }
              // For now, just keep the token but don't set user
              // User will be set after successful login
            }
          } catch (error) {
            console.error('Invalid token:', error);
            // Clear invalid tokens
            localStorage.removeItem(runtimeConfig.auth.tokenKey);
            localStorage.removeItem(runtimeConfig.auth.refreshTokenKey);
          }
        }
      } catch (error) {
        // Ignore errors in accessing localStorage in test environment
        console.error('Auth initialization error:', error);
      } finally {
        setLoading(false);
      }
    };

    initAuth();
  }, []);

  const login = async (email: string, password: string) => {
    try {
      const { data } = await api.post<LoginResponse>('/auth/login', {
        email,
        password
      });

      // Store tokens
      localStorage.setItem(runtimeConfig.auth.tokenKey, data.accessToken);
      localStorage.setItem(runtimeConfig.auth.refreshTokenKey, data.refreshToken);

      // Parse the user data from backend format
      const nameParts = data.user.name ? data.user.name.split(' ') : ['', ''];
      const userData: User = {
        id: data.user.id,
        email: data.user.email,
        firstName: nameParts[0] || 'User',
        lastName: nameParts.slice(1).join(' ') || '',
        isEmailVerified: data.user.isEmailVerified || false,
        subscriptionPlan: data.user.subscriptionPlan || 'FREE'
      };

      // Set user state
      setUser(userData);

      // Show success message
      toast.success(`Welcome back, ${userData.firstName}!`);

      // Note: Navigation is handled by the calling component (e.g., LoginPage)
      // This allows the caller to decide where to redirect (e.g., to intended destination)
    } catch (error) {
      const message = (error as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Login failed. Please try again.';
      toast.error(message);
      throw error;
    }
  };

  const logout = async () => {
    try {
      // Call logout endpoint to invalidate server-side session
      await api.post('/auth/logout');
    } catch (error) {
      console.error('Logout error:', error);
      // Continue with local logout even if server call fails
    } finally {
      // Clear local storage
      localStorage.removeItem(runtimeConfig.auth.tokenKey);
      localStorage.removeItem(runtimeConfig.auth.refreshTokenKey);
      
      // Clear user state
      setUser(null);
      
      // Navigate to login
      navigate('/login');
      
      // Show info message
      toast.info('You have been logged out');
    }
  };

  const register = async (data: RegisterData) => {
    try {
      await api.post('/auth/register', data);
      
      // Show success message
      toast.success('Registration successful! Please check your email to verify your account.');
      
      // Navigate to login page
      navigate('/login');
    } catch (error) {
      const message = (error as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Registration failed. Please try again.';
      toast.error(message);
      throw error;
    }
  };

  const refreshToken = async () => {
    const refreshTokenValue = localStorage.getItem(runtimeConfig.auth.refreshTokenKey);
    if (!refreshTokenValue) {
      throw new Error('No refresh token available');
    }

    try {
      const { data } = await api.post<{ accessToken: string; refreshToken: string }>(
        '/auth/refresh',
        { refreshToken: refreshTokenValue }
      );
      
      // Update tokens
      localStorage.setItem(runtimeConfig.auth.tokenKey, data.accessToken);
      localStorage.setItem(runtimeConfig.auth.refreshTokenKey, data.refreshToken);
    } catch (error) {
      // If refresh fails, logout user
      await logout();
      throw error;
    }
  };

  const updateUser = (updatedUser: User) => {
    setUser(updatedUser);
  };

  const value: AuthContextType = {
    user,
    loading,
    isAuthenticated: !!user,
    login,
    logout,
    register,
    refreshToken,
    updateUser,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
