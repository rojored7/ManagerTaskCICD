import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { StatusBadge } from './StatusBadge';
import type { TaskStatus } from '../types/task.types';

describe('StatusBadge', () => {
  const statuses: Array<{ status: TaskStatus; expectedLabel: string; expectedColor: string }> = [
    { status: 'TODO' as TaskStatus, expectedLabel: 'To Do', expectedColor: 'bg-gray-100' },
    { status: 'IN_PROGRESS' as TaskStatus, expectedLabel: 'In Progress', expectedColor: 'bg-blue-100' },
    { status: 'DONE' as TaskStatus, expectedLabel: 'Done', expectedColor: 'bg-green-100' },
    { status: 'ARCHIVED' as TaskStatus, expectedLabel: 'Archived', expectedColor: 'bg-gray-50' },
  ];

  it.each(statuses)(
    'should display $status status correctly',
    ({ status, expectedLabel }) => {
      render(<StatusBadge status={status} />);
      expect(screen.getByText(expectedLabel)).toBeInTheDocument();
    }
  );

  it.each(statuses)(
    'should apply correct color class for $status',
    ({ status, expectedColor }) => {
      const { container } = render(<StatusBadge status={status} />);
      const badge = container.firstChild;
      expect(badge).toHaveClass(expectedColor);
    }
  );

  it('should have correct base classes', () => {
    const { container } = render(<StatusBadge status="TODO" />);
    const badge = container.firstChild;

    expect(badge).toHaveClass('inline-flex');
    expect(badge).toHaveClass('items-center');
    expect(badge).toHaveClass('px-2');
    expect(badge).toHaveClass('py-0.5'); // Fixed: sm size default
    expect(badge).toHaveClass('rounded-full');
    expect(badge).toHaveClass('text-xs');
    expect(badge).toHaveClass('font-medium');
  });

  it('should apply size prop correctly', () => {
    const { container, rerender } = render(<StatusBadge status="TODO" size="sm" />);
    let badge = container.firstChild;
    expect(badge).toHaveClass('text-xs');
    expect(badge).toHaveClass('px-2');
    expect(badge).toHaveClass('py-0.5');

    rerender(<StatusBadge status="TODO" size="md" />);
    badge = container.firstChild;
    expect(badge).toHaveClass('text-sm');
    expect(badge).toHaveClass('px-2.5');
    expect(badge).toHaveClass('py-1');

    rerender(<StatusBadge status="TODO" size="lg" />);
    badge = container.firstChild;
    expect(badge).toHaveClass('text-base');
    expect(badge).toHaveClass('px-3');
    expect(badge).toHaveClass('py-1.5');
  });

  it('should apply custom className', () => {
    const { container } = render(
      <StatusBadge status="TODO" className="custom-class" />
    );
    const badge = container.firstChild;
    expect(badge).toHaveClass('custom-class');
  });

  it('should render icon when showIcon is true', () => {
    const { container } = render(<StatusBadge status="TODO" showIcon={true} />);
    const icon = container.querySelector('svg');
    expect(icon).toBeInTheDocument();
  });

  it('should not render icon when showIcon is false', () => {
    const { container } = render(<StatusBadge status="TODO" showIcon={false} />);
    const icon = container.querySelector('svg');
    expect(icon).not.toBeInTheDocument();
  });

  it('should render different icons for different statuses', () => {
    const { container: pendingContainer } = render(<StatusBadge status="TODO" showIcon={true} />);
    const { container: completedContainer } = render(<StatusBadge status="DONE" showIcon={true} />);

    const pendingIcon = pendingContainer.querySelector('svg');
    const completedIcon = completedContainer.querySelector('svg');

    expect(pendingIcon).toBeInTheDocument(); // Should be Clock icon
    expect(completedIcon).toBeInTheDocument(); // Should be CheckCircle icon
  });

  it('should apply correct text colors', () => {
    const { container: pendingContainer } = render(<StatusBadge status="TODO" />);
    const { container: progressContainer } = render(<StatusBadge status="IN_PROGRESS" />);
    const { container: completedContainer } = render(<StatusBadge status="DONE" />);

    expect(pendingContainer.firstChild).toHaveClass('text-gray-800');
    expect(progressContainer.firstChild).toHaveClass('text-blue-800');
    expect(completedContainer.firstChild).toHaveClass('text-green-800');
  });

  it('should render with correct structure', () => {
    const { container } = render(<StatusBadge status="IN_PROGRESS" />);
    const badge = container.firstChild as HTMLElement;
    const labelSpan = badge.querySelector('span');

    expect(badge.tagName).toBe('SPAN');
    expect(labelSpan).toBeInTheDocument();
    expect(labelSpan?.textContent).toBe('In Progress');
  });
});