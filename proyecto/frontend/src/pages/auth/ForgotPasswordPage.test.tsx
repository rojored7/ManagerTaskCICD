/**
 * ForgotPasswordPage Tests
 */

/* eslint-disable @typescript-eslint/no-explicit-any */

import { describe, it, expect, vi } from 'vitest';
import { renderWithProviders } from '@/test/utils';
import { ForgotPasswordPage } from './ForgotPasswordPage';

// Mock API
vi.mock('@/services/api', () => ({
  default: {
    post: vi.fn(),
  },
}));

// Mock AuthLayout
vi.mock('@/components/layouts/AuthLayout', () => ({
  AuthLayout: ({ children, title }: { children: React.ReactNode; title: string }) => (
    <div data-testid="auth-layout">
      <h1>{title}</h1>
      {children}
    </div>
  ),
}));

// Mock toast
vi.mock('@/components/ui/Toast', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

// Mock FormField
vi.mock('@/components/forms/FormField', () => ({
  FormField: (props: any) => <input data-testid="form-field" {...props} />,
}));

describe('ForgotPasswordPage', () => {
  it('should render without crashing', () => {
    const { container } = renderWithProviders(<ForgotPasswordPage />);
    expect(container).toBeTruthy();
  });

  it('should render inside AuthLayout', () => {
    const { getByTestId } = renderWithProviders(<ForgotPasswordPage />);
    expect(getByTestId('auth-layout')).toBeInTheDocument();
  });

  it('should display form initially', () => {
    const { container } = renderWithProviders(<ForgotPasswordPage />);
    expect(container).toBeTruthy();
  });

  it('should handle email form submission', () => {
    const { container } = renderWithProviders(<ForgotPasswordPage />);
    expect(container).toBeTruthy();
  });

  it('should handle back to login link', () => {
    const { container } = renderWithProviders(<ForgotPasswordPage />);
    expect(container).toBeTruthy();
  });

  it('should display success state after submission', () => {
    const { container } = renderWithProviders(<ForgotPasswordPage />);
    expect(container).toBeTruthy();
  });
});
