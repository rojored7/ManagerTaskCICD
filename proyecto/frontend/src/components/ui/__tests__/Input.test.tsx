import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Input } from '../Input';

describe('Input Component', () => {
  it('renders with label', () => {
    render(<Input label="Email" />);
    expect(screen.getByLabelText('Email')).toBeInTheDocument();
  });

  it('shows required indicator when required', () => {
    render(<Input label="Email" required />);
    expect(screen.getByLabelText('required')).toBeInTheDocument();
    expect(screen.getByLabelText('required')).toHaveTextContent('*');
  });

  it('displays error message', () => {
    render(<Input error="This field is required" />);
    expect(screen.getByRole('alert')).toHaveTextContent('This field is required');
  });

  it('has proper ARIA attributes when error', () => {
    render(<Input error="Invalid input" />);

    const input = screen.getByRole('textbox');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAttribute('aria-describedby');
  });

  it('displays helper text when no error', () => {
    render(<Input helperText="Enter your email address" />);
    expect(screen.getByText('Enter your email address')).toBeInTheDocument();
  });

  it('does not display helper text when error is present', () => {
    render(<Input error="Error message" helperText="Helper text" />);
    expect(screen.queryByText('Helper text')).not.toBeInTheDocument();
    expect(screen.getByText('Error message')).toBeInTheDocument();
  });

  it('accepts user input', async () => {
    const user = userEvent.setup();
    render(<Input label="Name" />);

    const input = screen.getByLabelText('Name');
    await user.type(input, 'John Doe');

    expect(input).toHaveValue('John Doe');
  });

  it('supports disabled state', () => {
    render(<Input disabled label="Disabled Input" />);

    const input = screen.getByLabelText('Disabled Input');
    expect(input).toBeDisabled();
  });

  it('generates unique IDs for multiple instances', () => {
    const { container } = render(
      <>
        <Input label="Input 1" />
        <Input label="Input 2" />
      </>
    );

    const labels = container.querySelectorAll('label');
    const inputs = container.querySelectorAll('input');

    expect(labels[0].getAttribute('for')).toBe(inputs[0].getAttribute('id'));
    expect(labels[1].getAttribute('for')).toBe(inputs[1].getAttribute('id'));
    expect(inputs[0].getAttribute('id')).not.toBe(inputs[1].getAttribute('id'));
  });

  it('applies error styles when error is present', () => {
    render(<Input error="Error" />);

    const input = screen.getByRole('textbox');
    expect(input).toHaveClass('border-danger-500', 'focus:ring-danger-500');
  });

  it('supports different input types', () => {
    const { rerender } = render(<Input type="email" />);
    expect(screen.getByRole('textbox')).toHaveAttribute('type', 'email');

    rerender(<Input type="tel" />);
    expect(screen.getByRole('textbox')).toHaveAttribute('type', 'tel');
  });
});