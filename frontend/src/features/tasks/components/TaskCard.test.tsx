
import { describe, it, expect, vi } from 'vitest';
import { renderWithProviders, screen, userEvent, createMockTask } from '@/test/utils';
import { TaskCard } from './TaskCard';

describe('TaskCard', () => {
  const mockTask = createMockTask({
    id: 'task-1',
    title: 'Test Task',
    description: 'Test Description',
    status: 'TODO',
    priority: 'HIGH',
    tags: ['backend', 'urgent'],
    dueDate: '2024-12-31T23:59:59Z',
    assignedTo: 'John Doe',
    attachments: [],
  });

  it('should render task title and description', () => {
    renderWithProviders(<TaskCard task={mockTask} />);

    expect(screen.getByText('Test Task')).toBeInTheDocument();
    expect(screen.getByText('Test Description')).toBeInTheDocument();
  });

  it('should display status badge with correct status', () => {
    renderWithProviders(<TaskCard task={mockTask} />);

    expect(screen.getByText('To Do')).toBeInTheDocument();
  });

  it('should display priority badge with correct priority', () => {
    renderWithProviders(<TaskCard task={mockTask} />);

    expect(screen.getByText('High')).toBeInTheDocument();
  });

  it('should display due date', () => {
    renderWithProviders(<TaskCard task={mockTask} />);

    // Look for the due date text
    const dueDateElement = screen.getByText(/Dec 31, 2024/i);
    expect(dueDateElement).toBeInTheDocument();
  });

  it('should display tags', () => {
    renderWithProviders(<TaskCard task={mockTask} />);

    expect(screen.getByText('backend')).toBeInTheDocument();
    expect(screen.getByText('urgent')).toBeInTheDocument();
  });

  it('should display assigned user', () => {
    renderWithProviders(<TaskCard task={mockTask} />);

    expect(screen.getByText('John Doe')).toBeInTheDocument();
  });

  // TODO: Sprint 3 - Implement attachment count display
  it.skip('should display attachment count when present', () => {
    renderWithProviders(<TaskCard task={mockTask} />);

    expect(screen.getByText('3')).toBeInTheDocument();
  });

  // TODO: Sprint 3 - Implement comment count display
  it.skip('should display comment count when present', () => {
    renderWithProviders(<TaskCard task={mockTask} />);

    expect(screen.getByText('5')).toBeInTheDocument();
  });

  // TODO: Sprint 3 - Implement subtask progress display
  it.skip('should display subtask progress when showSubtaskCount is true', () => {
    renderWithProviders(<TaskCard task={mockTask} />);

    expect(screen.getByText('1/2')).toBeInTheDocument();
  });

  // TODO: Sprint 3 - Implement subtask progress display
  it.skip('should not display subtask progress when showSubtaskCount is false', () => {
    renderWithProviders(<TaskCard task={mockTask} />);

    expect(screen.queryByText('1/2')).not.toBeInTheDocument();
  });

  it('should link to task detail page', () => {
    renderWithProviders(<TaskCard task={mockTask} />);

    const link = screen.getByRole('link');
    expect(link).toHaveAttribute('href', `/tasks/${mockTask.id}`);
  });

  it('should call onClick handler when clicked and onClick is provided', async () => {
    const handleClick = vi.fn();
    const user = userEvent.setup();

    renderWithProviders(<TaskCard task={mockTask} onClick={handleClick} />);

    const card = screen.getByRole('article');
    await user.click(card);

    expect(handleClick).toHaveBeenCalled();
  });

  it('should apply selected styles when selected prop is true', () => {
    renderWithProviders(<TaskCard task={mockTask} selected={true} />);

    const card = screen.getByRole('article');
    expect(card).toHaveClass('ring-2');
  });

  it('should apply custom className', () => {
    renderWithProviders(<TaskCard task={mockTask} className="custom-class" />);

    const card = screen.getByRole('link');
    expect(card).toHaveClass('custom-class');
  });

  it('should highlight overdue tasks', () => {
    const overdueTask = createMockTask({
      dueDate: '2020-01-01T00:00:00Z',
      status: 'TODO',
    });

    renderWithProviders(<TaskCard task={overdueTask} />);

    // Check if the card has the overdue border styling
    const card = screen.getByRole('link');
    expect(card).toHaveClass('border-l-4');
    expect(card).toHaveClass('border-l-red-500');
  });

  it('should not highlight completed tasks as overdue', () => {
    const completedTask = createMockTask({
      dueDate: '2020-01-01T00:00:00Z',
      status: 'DONE',
    });

    renderWithProviders(<TaskCard task={completedTask} />);

    // Check that the card does NOT have the overdue border styling
    const card = screen.getByRole('link');
    expect(card).not.toHaveClass('border-l-red-500');
  });

  it('should render without due date', () => {
    const taskWithoutDueDate = createMockTask({
      ...mockTask,
      dueDate: null,
    });

    renderWithProviders(<TaskCard task={taskWithoutDueDate} />);

    expect(screen.queryByText(/Dec 31, 2024/i)).not.toBeInTheDocument();
  });

  it('should render without tags', () => {
    const taskWithoutTags = createMockTask({
      ...mockTask,
      tags: [],
    });

    renderWithProviders(<TaskCard task={taskWithoutTags} />);

    expect(screen.queryByText('backend')).not.toBeInTheDocument();
    expect(screen.queryByText('urgent')).not.toBeInTheDocument();
  });

  it('should render without description', () => {
    const taskWithoutDescription = createMockTask({
      ...mockTask,
      description: '',
    });

    renderWithProviders(<TaskCard task={taskWithoutDescription} />);

    expect(screen.queryByText('Test Description')).not.toBeInTheDocument();
  });

  it('should handle different task statuses', () => {
    const statuses = [
      { value: 'TODO', label: 'To Do' },
      { value: 'IN_PROGRESS', label: 'In Progress' },
      { value: 'DONE', label: 'Done' },
      { value: 'ARCHIVED', label: 'Archived' }
    ] as const;

    statuses.forEach(({ value, label }) => {
      const { unmount } = renderWithProviders(
        <TaskCard task={createMockTask({ ...mockTask, status: value })} />
      );

      expect(screen.getByText(label)).toBeInTheDocument();
      unmount();
    });
  });

  it('should handle different task priorities', () => {
    const priorities = [
      { value: 'LOW', label: 'Low' },
      { value: 'MEDIUM', label: 'Medium' },
      { value: 'HIGH', label: 'High' },
      { value: 'URGENT', label: 'Urgent' }
    ] as const;

    priorities.forEach(({ value, label }) => {
      const { unmount } = renderWithProviders(
        <TaskCard task={createMockTask({ ...mockTask, priority: value })} />
      );

      expect(screen.getByText(label)).toBeInTheDocument();
      unmount();
    });
  });
});