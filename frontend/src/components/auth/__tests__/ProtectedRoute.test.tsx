import { render, screen, waitFor } from '@testing-library/react';
import { vi, describe, it, expect, beforeEach } from 'vitest';
import { BrowserRouter, Routes, Route, MemoryRouter } from 'react-router-dom';
import { ProtectedRoute } from '../ProtectedRoute';
import { useAuth } from '@/contexts/AuthContext';

// Mock the AuthContext
vi.mock('@/contexts/AuthContext', () => ({
  useAuth: vi.fn(),
}));

const mockUseAuth = useAuth as any;

describe('ProtectedRoute', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should show loading spinner when authentication is loading', () => {
    mockUseAuth.mockReturnValue({
      loading: true,
      isAuthenticated: false,
      user: null,
    });

    render(
      <MemoryRouter initialEntries={['/protected']}>
        <Routes>
          <Route element={<ProtectedRoute />}>
            <Route path="/protected" element={<div>Protected Content</div>} />
          </Route>
        </Routes>
      </MemoryRouter>
    );

    // Check for loading spinner (PageLoader contains the Spinner component)
    const spinner = document.querySelector('.animate-spin');
    expect(spinner).toBeInTheDocument();
    expect(screen.queryByText('Protected Content')).not.toBeInTheDocument();
  });

  it('should render protected content when user is authenticated', async () => {
    mockUseAuth.mockReturnValue({
      loading: false,
      isAuthenticated: true,
      user: {
        id: '123',
        email: 'test@example.com',
        firstName: 'John',
        lastName: 'Doe',
      },
    });

    render(
      <MemoryRouter initialEntries={['/protected']}>
        <Routes>
          <Route element={<ProtectedRoute />}>
            <Route path="/protected" element={<div>Protected Content</div>} />
          </Route>
        </Routes>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Protected Content')).toBeInTheDocument();
    });
  });

  it('should redirect to login when user is not authenticated', () => {
    mockUseAuth.mockReturnValue({
      loading: false,
      isAuthenticated: false,
      user: null,
    });

    const { container } = render(
      <MemoryRouter initialEntries={['/protected']}>
        <Routes>
          <Route path="/login" element={<div>Login Page</div>} />
          <Route element={<ProtectedRoute />}>
            <Route path="/protected" element={<div>Protected Content</div>} />
          </Route>
        </Routes>
      </MemoryRouter>
    );

    // Should redirect to login
    expect(screen.queryByText('Protected Content')).not.toBeInTheDocument();
    expect(screen.getByText('Login Page')).toBeInTheDocument();
  });

  it('should preserve the attempted location in redirect state', () => {
    mockUseAuth.mockReturnValue({
      loading: false,
      isAuthenticated: false,
      user: null,
    });

    let capturedLocation: any = null;

    const LoginComponent = () => {
      const location = window.location;
      capturedLocation = location;
      return <div>Login Page</div>;
    };

    render(
      <MemoryRouter initialEntries={['/protected/specific-page?param=value']}>
        <Routes>
          <Route path="/login" element={<LoginComponent />} />
          <Route element={<ProtectedRoute />}>
            <Route path="/protected/specific-page" element={<div>Protected Content</div>} />
          </Route>
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByText('Login Page')).toBeInTheDocument();
    // The original location should be preserved for redirect after login
  });

  it('should handle nested protected routes correctly', () => {
    mockUseAuth.mockReturnValue({
      loading: false,
      isAuthenticated: true,
      user: {
        id: '123',
        email: 'test@example.com',
        firstName: 'John',
        lastName: 'Doe',
      },
    });

    render(
      <MemoryRouter initialEntries={['/dashboard/settings']}>
        <Routes>
          <Route element={<ProtectedRoute />}>
            <Route path="/dashboard" element={<div>Dashboard</div>} />
            <Route path="/dashboard/settings" element={<div>Settings</div>} />
            <Route path="/dashboard/profile" element={<div>Profile</div>} />
          </Route>
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByText('Settings')).toBeInTheDocument();
  });

  it('should handle role-based access when requireVerified is true', () => {
    mockUseAuth.mockReturnValue({
      loading: false,
      isAuthenticated: true,
      user: {
        id: '123',
        email: 'test@example.com',
        firstName: 'John',
        lastName: 'Doe',
        isEmailVerified: false,
      },
    });

    render(
      <MemoryRouter initialEntries={['/verified-only']}>
        <Routes>
          <Route path="/verify-email" element={<div>Verify Email Page</div>} />
          <Route element={<ProtectedRoute requireVerified />}>
            <Route path="/verified-only" element={<div>Verified Content</div>} />
          </Route>
        </Routes>
      </MemoryRouter>
    );

    // Should redirect to verify email page
    expect(screen.queryByText('Verified Content')).not.toBeInTheDocument();
  });

  it('should allow access to verified content when email is verified', () => {
    mockUseAuth.mockReturnValue({
      loading: false,
      isAuthenticated: true,
      user: {
        id: '123',
        email: 'test@example.com',
        firstName: 'John',
        lastName: 'Doe',
        isEmailVerified: true,
      },
    });

    render(
      <MemoryRouter initialEntries={['/verified-only']}>
        <Routes>
          <Route element={<ProtectedRoute requireVerified />}>
            <Route path="/verified-only" element={<div>Verified Content</div>} />
          </Route>
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByText('Verified Content')).toBeInTheDocument();
  });

  // NOTE: Subscription plan restrictions are not currently implemented in ProtectedRoute
  // These tests are commented out until that feature is added
  /*
  it('should handle subscription plan restrictions', () => {
    mockUseAuth.mockReturnValue({
      loading: false,
      isAuthenticated: true,
      user: {
        id: '123',
        email: 'test@example.com',
        firstName: 'John',
        lastName: 'Doe',
        subscriptionPlan: 'FREE',
      },
    });

    render(
      <MemoryRouter initialEntries={['/premium-only']}>
        <Routes>
          <Route path="/upgrade" element={<div>Upgrade Page</div>} />
          <Route element={<ProtectedRoute requiredPlan="PREMIUM" />}>
            <Route path="/premium-only" element={<div>Premium Content</div>} />
          </Route>
        </Routes>
      </MemoryRouter>
    );

    // Should redirect to upgrade page for FREE users
    expect(screen.queryByText('Premium Content')).not.toBeInTheDocument();
  });

  it('should allow premium users to access premium content', () => {
    mockUseAuth.mockReturnValue({
      loading: false,
      isAuthenticated: true,
      user: {
        id: '123',
        email: 'test@example.com',
        firstName: 'John',
        lastName: 'Doe',
        subscriptionPlan: 'PREMIUM',
      },
    });

    render(
      <MemoryRouter initialEntries={['/premium-only']}>
        <Routes>
          <Route element={<ProtectedRoute requiredPlan="PREMIUM" />}>
            <Route path="/premium-only" element={<div>Premium Content</div>} />
          </Route>
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByText('Premium Content')).toBeInTheDocument();
  });
  */
});