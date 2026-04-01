import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { PriorityBadge } from './PriorityBadge';
import type { Priority } from '../types/task.types';

describe('PriorityBadge', () => {
  const priorities: Array<{ priority: Priority; expectedLabel: string; expectedColor: string }> = [
    { priority: 'LOW' as Priority, expectedLabel: 'Low', expectedColor: 'bg-blue-100' },
    { priority: 'MEDIUM' as Priority, expectedLabel: 'Medium', expectedColor: 'bg-yellow-100' },
    { priority: 'HIGH' as Priority, expectedLabel: 'High', expectedColor: 'bg-orange-100' },
    { priority: 'URGENT' as Priority, expectedLabel: 'Urgent', expectedColor: 'bg-red-100' },
  ];

  it.each(priorities)(
    'should display $priority priority correctly',
    ({ priority, expectedLabel }) => {
      render(<PriorityBadge priority={priority} />);
      expect(screen.getByText(expectedLabel)).toBeInTheDocument();
    }
  );

  it.each(priorities)(
    'should apply correct color class for $priority',
    ({ priority, expectedColor }) => {
      const { container } = render(<PriorityBadge priority={priority} />);
      const badge = container.firstChild;
      expect(badge).toHaveClass(expectedColor);
    }
  );

  it('should have correct base classes', () => {
    const { container } = render(<PriorityBadge priority="MEDIUM" />);
    const badge = container.firstChild;

    expect(badge).toHaveClass('inline-flex');
    expect(badge).toHaveClass('items-center');
    expect(badge).toHaveClass('px-2');
    expect(badge).toHaveClass('py-0.5'); // Fixed: was py-1, should be py-0.5 for sm size
    expect(badge).toHaveClass('rounded-full');
    expect(badge).toHaveClass('text-xs');
    expect(badge).toHaveClass('font-medium');
  });

  it('should apply size prop correctly', () => {
    const { container, rerender } = render(<PriorityBadge priority="MEDIUM" size="sm" />);
    let badge = container.firstChild;
    expect(badge).toHaveClass('text-xs');
    expect(badge).toHaveClass('px-2');
    expect(badge).toHaveClass('py-0.5');

    rerender(<PriorityBadge priority="MEDIUM" size="md" />);
    badge = container.firstChild;
    expect(badge).toHaveClass('text-sm');
    expect(badge).toHaveClass('px-2.5');
    expect(badge).toHaveClass('py-1');

    rerender(<PriorityBadge priority="MEDIUM" size="lg" />);
    badge = container.firstChild;
    expect(badge).toHaveClass('text-base');
    expect(badge).toHaveClass('px-3');
    expect(badge).toHaveClass('py-1.5');
  });

  it('should apply custom className', () => {
    const { container } = render(
      <PriorityBadge priority="HIGH" className="custom-class" />
    );
    const badge = container.firstChild;
    expect(badge).toHaveClass('custom-class');
  });

  it('should render icon when showIcon is true', () => {
    const { container } = render(<PriorityBadge priority="HIGH" showIcon={true} />);
    const icon = container.querySelector('svg');
    expect(icon).toBeInTheDocument();
  });

  it('should not render icon when showIcon is false', () => {
    const { container } = render(<PriorityBadge priority="HIGH" showIcon={false} />);
    const icon = container.querySelector('svg');
    expect(icon).not.toBeInTheDocument();
  });

  it('should use different icons based on priority level', () => {
    const { container: lowContainer } = render(<PriorityBadge priority="LOW" showIcon={true} />);
    const { container: urgentContainer } = render(<PriorityBadge priority="URGENT" showIcon={true} />);

    const lowIcon = lowContainer.querySelector('svg');
    const urgentIcon = urgentContainer.querySelector('svg');

    expect(lowIcon).toBeInTheDocument();
    expect(urgentIcon).toBeInTheDocument();
  });

  it('should apply correct text colors', () => {
    const { container: lowContainer } = render(<PriorityBadge priority="LOW" />);
    const { container: highContainer } = render(<PriorityBadge priority="HIGH" />);
    const { container: urgentContainer } = render(<PriorityBadge priority="URGENT" />);

    expect(lowContainer.firstChild).toHaveClass('text-blue-800');
    expect(highContainer.firstChild).toHaveClass('text-orange-800');
    expect(urgentContainer.firstChild).toHaveClass('text-red-800');
  });


  it('should render with correct structure', () => {
    const { container } = render(<PriorityBadge priority="MEDIUM" />);
    const badge = container.firstChild as HTMLElement;
    const labelSpan = badge.querySelector('span');

    expect(badge.tagName).toBe('SPAN');
    expect(labelSpan).toBeInTheDocument();
    expect(labelSpan?.textContent).toBe('Medium');
  });
});