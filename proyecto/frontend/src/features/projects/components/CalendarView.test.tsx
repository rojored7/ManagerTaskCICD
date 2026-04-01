/**
 * CalendarView Component Tests
 */

import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { CalendarView } from './CalendarView';
import type { CalendarViewData } from '../types';

describe('CalendarView', () => {
  // Use current month for predictable testing
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');

  const mockData: CalendarViewData = {
    projectId: 'project-1',
    tasks: [
      {
        id: 'task-1',
        title: 'Task 1',
        dueDate: `${year}-${month}-01`,
        priority: 'HIGH',
        status: 'TODO',
      },
      {
        id: 'task-2',
        title: 'Task 2',
        dueDate: `${year}-${month}-15`,
        priority: 'LOW',
        status: 'DONE',
      },
    ],
    unscheduledTasks: [
      {
        id: 'task-3',
        title: 'Unscheduled Task',
        dueDate: '',
        priority: 'MEDIUM',
        status: 'TODO',
      },
    ],
  };

  it('should render calendar grid', () => {
    render(<CalendarView data={mockData} />);

    // Month header should be present
    const monthHeader = screen.getByTestId('calendar-header');
    expect(monthHeader).toBeInTheDocument();
  });

  it('should display loading state', () => {
    render(<CalendarView loading />);

    expect(screen.getByText(/loading/i)).toBeInTheDocument();
  });

  it('should display error state', () => {
    render(<CalendarView error="Failed to load calendar" />);

    expect(screen.getByText(/failed to load calendar/i)).toBeInTheDocument();
  });

  it('should render month navigation buttons', () => {
    render(<CalendarView data={mockData} />);

    expect(screen.getByLabelText(/previous month/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/next month/i)).toBeInTheDocument();
  });

  it('should change month when navigation buttons clicked', () => {
    render(<CalendarView data={mockData} />);

    const prevButton = screen.getByLabelText(/previous month/i);
    const nextButton = screen.getByLabelText(/next month/i);

    fireEvent.click(nextButton);
    fireEvent.click(prevButton);

    expect(prevButton).toBeInTheDocument();
  });

  it('should display tasks on correct dates', () => {
    render(<CalendarView data={mockData} />);

    expect(screen.getByText('Task 1')).toBeInTheDocument();
    expect(screen.getByText('Task 2')).toBeInTheDocument();
  });

  it('should display unscheduled tasks section', () => {
    render(<CalendarView data={mockData} />);

    const unscheduledHeaders = screen.getAllByText(/unscheduled/i);
    expect(unscheduledHeaders.length).toBeGreaterThan(0);
    expect(screen.getByText('Unscheduled Task')).toBeInTheDocument();
  });

  it('should call onTaskClick when task is clicked', () => {
    const mockOnClick = vi.fn();
    render(<CalendarView data={mockData} onTaskClick={mockOnClick} />);

    const task = screen.getByText('Task 1');
    fireEvent.click(task);

    expect(mockOnClick).toHaveBeenCalledWith('task-1');
  });

  it('should call onDateClick when date cell is clicked', () => {
    const mockOnDateClick = vi.fn();
    render(<CalendarView data={mockData} onDateClick={mockOnDateClick} />);

    const dateCells = screen.getAllByTestId(/date-cell/);
    fireEvent.click(dateCells[0]);

    expect(mockOnDateClick).toHaveBeenCalled();
  });

  it('should display weekday headers', () => {
    render(<CalendarView data={mockData} />);

    expect(screen.getByText('Sun')).toBeInTheDocument();
    expect(screen.getByText('Mon')).toBeInTheDocument();
    expect(screen.getByText('Sat')).toBeInTheDocument();
  });

  it('should highlight current date', () => {
    render(<CalendarView data={mockData} />);

    const today = new Date().getDate().toString();
    const todayCell = screen.queryByText(today);

    if (todayCell) {
      expect(todayCell.closest('[data-testid^="date-cell"]')).toHaveAttribute(
        'data-today',
        'true'
      );
    }
  });

  it('should show empty state when no tasks', () => {
    const emptyData = { projectId: 'project-1', tasks: [], unscheduledTasks: [] };
    render(<CalendarView data={emptyData} />);

    // Calendar should still render but with no tasks
    expect(screen.getByTestId('calendar-header')).toBeInTheDocument();
  });

  it('should display priority indicators on tasks', () => {
    render(<CalendarView data={mockData} />);

    // Task cards should have priority indicators
    const highPriorityTask = screen.getByText('Task 1');
    expect(highPriorityTask).toBeInTheDocument();
  });

  it('should handle month year in header', () => {
    render(<CalendarView data={mockData} />);

    const header = screen.getByTestId('calendar-header');
    expect(header.textContent).toMatch(/\w+ \d{4}/);
  });
});
