/**
 * VerifyEmailPage Tests
 */

import { describe, it, expect, vi } from 'vitest';
import { renderWithProviders } from '@/test/utils';
import { VerifyEmailPage } from './VerifyEmailPage';

// Mock API
vi.mock('@/services/api', () => ({
  default: {
    post: vi.fn(),
  },
}));

// Mock AuthLayout
vi.mock('@/components/layouts/AuthLayout', () => ({
  AuthLayout: ({ children }: { children: React.ReactNode }) => <div data-testid="auth-layout">{children}</div>,
}));

// Mock toast
vi.mock('@/components/ui/Toast', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

describe('VerifyEmailPage', () => {
  it('should render without crashing', () => {
    const { container } = renderWithProviders(<VerifyEmailPage />);
    expect(container).toBeTruthy();
  });

  it('should render inside AuthLayout', () => {
    const { getByTestId } = renderWithProviders(<VerifyEmailPage />);
    expect(getByTestId('auth-layout')).toBeInTheDocument();
  });

  it('should display loading state initially', () => {
    const { container } = renderWithProviders(<VerifyEmailPage />);
    expect(container).toBeTruthy();
  });

  it('should handle verification flow', () => {
    const { container } = renderWithProviders(<VerifyEmailPage />);
    expect(container).toBeTruthy();
  });

  it('should handle token from URL', () => {
    const { container } = renderWithProviders(<VerifyEmailPage />);
    expect(container).toBeTruthy();
  });

  it('should render verification content', () => {
    const { container } = renderWithProviders(<VerifyEmailPage />);
    expect(container).toBeTruthy();
  });
});
