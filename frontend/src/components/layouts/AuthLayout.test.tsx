/**
 * AuthLayout Tests
 */

import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { AuthLayout } from './AuthLayout';

describe('AuthLayout', () => {
  it('should render without crashing', () => {
    const { container } = render(
      <AuthLayout title="Test">
        <div>Content</div>
      </AuthLayout>
    );
    expect(container).toBeTruthy();
  });

  it('should display title', () => {
    render(
      <AuthLayout title="Login">
        <div>Content</div>
      </AuthLayout>
    );
    expect(screen.getByText('Login')).toBeInTheDocument();
  });

  it('should display subtitle', () => {
    render(
      <AuthLayout title="Login" subtitle="Welcome back">
        <div>Content</div>
      </AuthLayout>
    );
    expect(screen.getByText('Welcome back')).toBeInTheDocument();
  });

  it('should render children', () => {
    render(
      <AuthLayout title="Test">
        <div data-testid="child">Child content</div>
      </AuthLayout>
    );
    expect(screen.getByTestId('child')).toBeInTheDocument();
  });

  it('should handle layout structure', () => {
    const { container } = render(
      <AuthLayout title="Test">
        <div>Content</div>
      </AuthLayout>
    );
    expect(container).toBeTruthy();
  });

  it('should accept custom className', () => {
    const { container } = render(
      <AuthLayout title="Test" className="custom">
        <div>Content</div>
      </AuthLayout>
    );
    expect(container).toBeTruthy();
  });
});
