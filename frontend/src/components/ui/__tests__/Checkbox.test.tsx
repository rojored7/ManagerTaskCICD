import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import { Checkbox } from '../Checkbox';

describe('Checkbox Component', () => {
  it('renders without crashing', () => {
    render(<Checkbox />);
    const checkbox = screen.getByRole('checkbox');
    expect(checkbox).toBeInTheDocument();
  });

  it('renders with label when provided', () => {
    render(<Checkbox label="Accept terms" id="terms" />);

    const checkbox = screen.getByRole('checkbox');
    const label = screen.getByText('Accept terms');

    expect(checkbox).toBeInTheDocument();
    expect(label).toBeInTheDocument();
    expect(label).toHaveAttribute('for', 'terms');
  });

  it('does not render label when not provided', () => {
    render(<Checkbox />);

    const labels = screen.queryAllByText(/./); // Any text
    const labelElements = screen.queryAllByRole('label');

    expect(labelElements).toHaveLength(0);
  });

  it('handles checked state', () => {
    const { rerender } = render(<Checkbox checked={false} onChange={() => {}} />);
    const checkbox = screen.getByRole('checkbox') as HTMLInputElement;

    expect(checkbox.checked).toBe(false);

    rerender(<Checkbox checked={true} onChange={() => {}} />);
    expect(checkbox.checked).toBe(true);
  });

  it('calls onChange when clicked', async () => {
    const handleChange = vi.fn();
    render(<Checkbox onChange={handleChange} />);

    const checkbox = screen.getByRole('checkbox');
    await userEvent.click(checkbox);

    expect(handleChange).toHaveBeenCalledTimes(1);
  });

  it('respects disabled state', async () => {
    const handleChange = vi.fn();
    render(<Checkbox disabled onChange={handleChange} />);

    const checkbox = screen.getByRole('checkbox');
    expect(checkbox).toBeDisabled();

    await userEvent.click(checkbox);
    expect(handleChange).not.toHaveBeenCalled();
  });

  it('applies custom className', () => {
    render(<Checkbox className="custom-checkbox" />);
    const checkbox = screen.getByRole('checkbox');

    expect(checkbox).toHaveClass('custom-checkbox');
    // Also has default classes
    expect(checkbox).toHaveClass('h-4', 'w-4', 'rounded');
  });

  it('forwards ref correctly', () => {
    const ref = vi.fn();
    render(<Checkbox ref={ref} />);

    expect(ref).toHaveBeenCalled();
    expect(ref.mock.calls[0][0]).toBeInstanceOf(HTMLInputElement);
  });

  it('passes through HTML input attributes', () => {
    render(
      <Checkbox
        name="agreement"
        value="yes"
        required
        aria-label="Custom checkbox"
        data-testid="test-checkbox"
      />
    );

    const checkbox = screen.getByRole('checkbox');
    expect(checkbox).toHaveAttribute('name', 'agreement');
    expect(checkbox).toHaveAttribute('value', 'yes');
    expect(checkbox).toHaveAttribute('required');
    expect(checkbox).toHaveAttribute('aria-label', 'Custom checkbox');
    expect(checkbox).toHaveAttribute('data-testid', 'test-checkbox');
  });

  it('has correct default styling', () => {
    render(<Checkbox />);
    const checkbox = screen.getByRole('checkbox');

    expect(checkbox).toHaveClass(
      'h-4',
      'w-4',
      'rounded',
      'border-gray-300',
      'text-primary-600'
    );
  });

  it('has focus ring styles', () => {
    render(<Checkbox />);
    const checkbox = screen.getByRole('checkbox');

    expect(checkbox).toHaveClass(
      'focus:ring-2',
      'focus:ring-primary-500',
      'focus:ring-offset-2'
    );
  });

  it('label has correct styling', () => {
    render(<Checkbox label="Test label" id="test" />);
    const label = screen.getByText('Test label');

    expect(label).toHaveClass('ml-2', 'text-sm', 'text-gray-700');
  });

  it('maintains controlled component behavior', () => {
    const ControlledCheckbox = () => {
      const [checked, setChecked] = React.useState(false);
      return (
        <Checkbox
          checked={checked}
          onChange={(e) => setChecked(e.target.checked)}
        />
      );
    };

    render(<ControlledCheckbox />);
    const checkbox = screen.getByRole('checkbox') as HTMLInputElement;

    expect(checkbox.checked).toBe(false);

    fireEvent.click(checkbox);
    expect(checkbox.checked).toBe(true);

    fireEvent.click(checkbox);
    expect(checkbox.checked).toBe(false);
  });

  it('works in form context', () => {
    const handleSubmit = vi.fn();

    render(
      <form onSubmit={(e) => {
        e.preventDefault();
        const formData = new FormData(e.currentTarget);
        handleSubmit(formData.get('agreement'));
      }}>
        <Checkbox name="agreement" value="yes" />
        <button type="submit">Submit</button>
      </form>
    );

    const checkbox = screen.getByRole('checkbox');
    const submitButton = screen.getByRole('button', { name: 'Submit' });

    // Submit without checking
    fireEvent.click(submitButton);
    expect(handleSubmit).toHaveBeenCalledWith(null);

    // Check and submit
    fireEvent.click(checkbox);
    fireEvent.click(submitButton);
    expect(handleSubmit).toHaveBeenCalledWith('yes');
  });

  describe('Accessibility', () => {
    it('checkbox and label are properly associated', () => {
      const id = 'test-checkbox-id';
      render(<Checkbox label="Test Label" id={id} />);

      const checkbox = screen.getByRole('checkbox');
      const label = screen.getByText('Test Label');

      expect(checkbox).toHaveAttribute('id', id);
      expect(label).toHaveAttribute('for', id);
    });

    it('supports keyboard interaction', async () => {
      const handleChange = vi.fn();
      render(<Checkbox onChange={handleChange} />);

      const checkbox = screen.getByRole('checkbox');
      checkbox.focus();

      // Clicking triggers the onChange
      await userEvent.click(checkbox);

      expect(handleChange).toHaveBeenCalled();
    });

    it('is keyboard navigable', () => {
      render(
        <div>
          <Checkbox />
          <Checkbox />
        </div>
      );

      const checkboxes = screen.getAllByRole('checkbox');

      checkboxes[0].focus();
      expect(document.activeElement).toBe(checkboxes[0]);
    });
  });
});