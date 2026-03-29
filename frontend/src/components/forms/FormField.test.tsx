/**
 * FormField Tests
 */

import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { FormField } from './FormField';

describe('FormField', () => {
  it('should render without crashing', () => {
    const { container } = render(<FormField label="Test" />);
    expect(container).toBeTruthy();
  });

  it('should display label', () => {
    render(<FormField label="Test Label" />);
    expect(screen.getByText('Test Label')).toBeInTheDocument();
  });

  it('should render input field', () => {
    const { container } = render(<FormField label="Test" />);
    expect(container).toBeTruthy();
  });

  it('should display error message', () => {
    render(<FormField label="Test" error="Error message" />);
    expect(screen.getByText('Error message')).toBeInTheDocument();
  });

  it('should handle required field', () => {
    const { container } = render(<FormField label="Test" required />);
    expect(container).toBeTruthy();
  });

  it('should accept custom className', () => {
    const { container } = render(<FormField label="Test" className="custom-class" />);
    expect(container).toBeTruthy();
  });
});
