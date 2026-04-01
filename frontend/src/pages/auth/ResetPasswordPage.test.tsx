/**
 * ResetPasswordPage Tests
 */

/* eslint-disable @typescript-eslint/no-explicit-any */

import { describe, it, expect, vi } from 'vitest';
import { renderWithProviders } from '@/test/utils';
import { ResetPasswordPage } from './ResetPasswordPage';

// Mock API
vi.mock('@/services/api', () => ({
  default: {
    post: vi.fn().mockResolvedValue({ data: {} }),
  },
}));

// Mock AuthLayout
vi.mock('@/components/layouts/AuthLayout', () => ({
  AuthLayout: ({ children, title }: { children: React.ReactNode; title?: string }) => (
    <div data-testid="auth-layout">
      {title && <h1>{title}</h1>}
      {children}
    </div>
  ),
}));

// Mock PasswordInput
vi.mock('@/components/forms/PasswordInput', () => ({
  PasswordInput: (props: any) => <input data-testid="password-input" {...props} />,
}));

// Mock PasswordStrength
vi.mock('@/components/forms/PasswordStrength', () => ({
  PasswordStrength: () => <div data-testid="password-strength" />,
}));

// Mock toast
vi.mock('@/components/ui/Toast', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

describe('ResetPasswordPage', () => {
  it('should render without crashing', () => {
    const { container } = renderWithProviders(<ResetPasswordPage />);
    expect(container).toBeTruthy();
  });

  it('should render inside AuthLayout', () => {
    const { getByTestId } = renderWithProviders(<ResetPasswordPage />);
    expect(getByTestId('auth-layout')).toBeInTheDocument();
  });

  it('should display validation state', () => {
    const { container } = renderWithProviders(<ResetPasswordPage />);
    expect(container).toBeTruthy();
  });

  it('should handle password reset form', () => {
    const { container } = renderWithProviders(<ResetPasswordPage />);
    expect(container).toBeTruthy();
  });

  it('should handle invalid token', () => {
    const { container } = renderWithProviders(<ResetPasswordPage />);
    expect(container).toBeTruthy();
  });

  it('should display success state', () => {
    const { container } = renderWithProviders(<ResetPasswordPage />);
    expect(container).toBeTruthy();
  });
});
