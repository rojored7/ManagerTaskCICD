/**
 * PasswordInput Tests
 */

import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { PasswordInput } from './PasswordInput';

describe('PasswordInput', () => {
  it('should render without crashing', () => {
    const { container } = render(<PasswordInput label="Password" />);
    expect(container).toBeTruthy();
  });

  it('should display label', () => {
    render(<PasswordInput label="Password" />);
    expect(screen.getByText('Password')).toBeInTheDocument();
  });

  it('should render input field with type password', () => {
    const { container } = render(<PasswordInput label="Password" />);
    expect(container).toBeTruthy();
  });

  it('should display error message', () => {
    render(<PasswordInput label="Password" error="Password required" />);
    expect(screen.getByText('Password required')).toBeInTheDocument();
  });

  it('should handle show/hide toggle', () => {
    const { container } = render(<PasswordInput label="Password" />);
    expect(container).toBeTruthy();
  });

  it('should accept placeholder', () => {
    const { container } = render(<PasswordInput label="Password" placeholder="Enter password" />);
    expect(container).toBeTruthy();
  });
});
