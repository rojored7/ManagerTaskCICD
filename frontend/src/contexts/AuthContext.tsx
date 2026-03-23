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

interface AuthContextType {
  user: User | null;
  loading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string, rememberMe?: boolean) => Promise<void>;
  logout: () => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  refreshToken: () => Promise<void>;
  updateUser: (user: User) => void;
}

interface RegisterData {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
}

interface LoginResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // Load user from token on mount
  useEffect(() => {
    const initAuth = async () => {
      const accessToken = localStorage.getItem(runtimeConfig.auth.tokenKey);
      if (accessToken) {
        try {
          const { data } = await api.get<User>('/auth/me');
          setUser(data);
        } catch (error) {
          console.error('Failed to fetch user:', error);
          // Clear invalid tokens
          localStorage.removeItem(runtimeConfig.auth.tokenKey);
          localStorage.removeItem(runtimeConfig.auth.refreshTokenKey);
        }
      }
      setLoading(false);
    };

    initAuth();
  }, []);

  const login = async (email: string, password: string, rememberMe = false) => {
    try {
      const { data } = await api.post<LoginResponse>('/auth/login', { 
        email, 
        password,
        rememberMe 
      });

      // Store tokens
      localStorage.setItem(runtimeConfig.auth.tokenKey, data.accessToken);
      localStorage.setItem(runtimeConfig.auth.refreshTokenKey, data.refreshToken);
      
      // Set user state
      setUser(data.user);

      // Show success message
      toast.success(`Welcome back, ${data.user.firstName}!`);
      
      // Navigate to dashboard
      navigate('/dashboard');
    } catch (error: any) {
      const message = error.response?.data?.message || 'Login failed. Please try again.';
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
    } catch (error: any) {
      const message = error.response?.data?.message || 'Registration failed. Please try again.';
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

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
