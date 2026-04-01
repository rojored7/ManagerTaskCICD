/**
 * App Component Tests
 */

import { describe, it, expect, vi } from 'vitest';
import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from './App';

// Mock AuthContext
vi.mock('@/contexts/AuthContext', () => ({
  AuthProvider: ({ children }: { children: React.ReactNode }) => <div data-testid="auth-provider">{children}</div>,
  useAuth: vi.fn(() => ({
    isLoading: false,
    isAuthenticated: false,
    user: null,
  })),
}));

// Mock QueryClient
vi.mock('@tanstack/react-query', () => ({
  QueryClient: class {
    mount = vi.fn();
    unmount = vi.fn();
    defaultOptions = {};
  },
  QueryClientProvider: ({ children }: { children: React.ReactNode }) => <div data-testid="query-provider">{children}</div>,
}));

// Mock Toaster
vi.mock('sonner', () => ({
  Toaster: () => <div data-testid="toaster" />,
  toast: { success: vi.fn(), error: vi.fn() },
}));

// Mock BrowserRouter
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    BrowserRouter: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  };
});

describe('App', () => {
  it('should render without crashing', () => {
    const { container } = render(
      <MemoryRouter>
        <App />
      </MemoryRouter>
    );

    expect(container).toBeTruthy();
  });

  it('should render auth provider', () => {
    const { getByTestId } = render(
      <MemoryRouter>
        <App />
      </MemoryRouter>
    );

    expect(getByTestId('auth-provider')).toBeInTheDocument();
  });


  it('should render toaster', () => {
    const { getByTestId } = render(
      <MemoryRouter>
        <App />
      </MemoryRouter>
    );

    expect(getByTestId('toaster')).toBeInTheDocument();
  });

  it('should handle root path', () => {
    const { container } = render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>
    );

    expect(container).toBeTruthy();
  });

  it('should handle login path', () => {
    const { container } = render(
      <MemoryRouter initialEntries={['/login']}>
        <App />
      </MemoryRouter>
    );

    expect(container).toBeTruthy();
  });

  it('should handle register path', () => {
    const { container } = render(
      <MemoryRouter initialEntries={['/register']}>
        <App />
      </MemoryRouter>
    );

    expect(container).toBeTruthy();
  });

  it('should handle dashboard path', () => {
    const { container } = render(
      <MemoryRouter initialEntries={['/dashboard']}>
        <App />
      </MemoryRouter>
    );

    expect(container).toBeTruthy();
  });

  it('should handle unknown routes', () => {
    const { container } = render(
      <MemoryRouter initialEntries={['/unknown-route']}>
        <App />
      </MemoryRouter>
    );

    expect(container).toBeTruthy();
  });

  it('should handle nested routes', () => {
    const { container } = render(
      <MemoryRouter initialEntries={['/dashboard/tasks']}>
        <App />
      </MemoryRouter>
    );

    expect(container).toBeTruthy();
  });
});
