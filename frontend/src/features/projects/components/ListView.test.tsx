/**
 * ListView Component Tests
 */

import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { ListView } from './ListView';
import type { ListViewData } from '../types';

describe('ListView', () => {
  const mockData: ListViewData = {
    projectId: 'project-1',
    total: 2,
    tasks: [
      {
        id: 'task-1',
        title: 'Task 1',
        status: 'TODO',
        priority: 'HIGH',
        dueDate: '2026-04-01',
        tags: ['frontend'],
        assignedTo: null,
        estimatedHours: 5,
        completedAt: null,
      },
      {
        id: 'task-2',
        title: 'Task 2',
        status: 'DONE',
        priority: 'LOW',
        dueDate: null,
        tags: [],
        assignedTo: 'user-1',
        estimatedHours: null,
        completedAt: '2026-03-30T10:00:00Z',
      },
    ],
  };

  it('should render table headers', () => {
    render(<ListView data={mockData} />);

    expect(screen.getByText('Title')).toBeInTheDocument();
    expect(screen.getByText('Status')).toBeInTheDocument();
    expect(screen.getByText('Priority')).toBeInTheDocument();
    expect(screen.getByText('Due Date')).toBeInTheDocument();
  });

  it('should render all tasks', () => {
    render(<ListView data={mockData} />);

    expect(screen.getByText('Task 1')).toBeInTheDocument();
    expect(screen.getByText('Task 2')).toBeInTheDocument();
  });

  it('should display loading state', () => {
    render(<ListView loading />);

    expect(screen.getByText(/loading/i)).toBeInTheDocument();
  });

  it('should display error state', () => {
    render(<ListView error="Failed to load" />);

    expect(screen.getByText(/failed to load/i)).toBeInTheDocument();
  });

  it('should show empty state when no tasks', () => {
    const emptyData = { projectId: 'project-1', total: 0, tasks: [] };
    render(<ListView data={emptyData} />);

    expect(screen.getByText(/no tasks found/i)).toBeInTheDocument();
  });

  it('should call onTaskClick when row is clicked', () => {
    const mockOnClick = vi.fn();
    render(<ListView data={mockData} onTaskClick={mockOnClick} />);

    const row = screen.getByText('Task 1').closest('tr');
    fireEvent.click(row!);

    expect(mockOnClick).toHaveBeenCalledWith('task-1');
  });

  it('should display status badges', () => {
    render(<ListView data={mockData} />);

    expect(screen.getByText('TODO')).toBeInTheDocument();
    expect(screen.getByText('DONE')).toBeInTheDocument();
  });

  it('should display priority badges', () => {
    render(<ListView data={mockData} />);

    expect(screen.getByText('HIGH')).toBeInTheDocument();
    expect(screen.getByText('LOW')).toBeInTheDocument();
  });

  it('should format dates correctly', () => {
    render(<ListView data={mockData} />);

    expect(screen.getByText('Apr 01, 2026')).toBeInTheDocument();
  });

  it('should show dash for missing values', () => {
    render(<ListView data={mockData} />);

    // Task 2 has no dueDate
    const rows = screen.getAllByRole('row');
    const task2Row = rows.find((row) => row.textContent?.includes('Task 2'));
    expect(task2Row).toHaveTextContent('-');
  });

  it('should sort tasks when header is clicked', () => {
    const mockOnSort = vi.fn();
    render(<ListView data={mockData} onSort={mockOnSort} />);

    const titleHeader = screen.getByText('Title');
    fireEvent.click(titleHeader);

    expect(mockOnSort).toHaveBeenCalledWith('title');
  });

  it('should display estimated hours', () => {
    render(<ListView data={mockData} />);

    expect(screen.getByText(/5h/)).toBeInTheDocument();
  });

  it('should display tags', () => {
    render(<ListView data={mockData} />);

    expect(screen.getByText('frontend')).toBeInTheDocument();
  });

  it('should display completed date for done tasks', () => {
    render(<ListView data={mockData} />);

    expect(screen.getByText(/mar 30, 2026/i)).toBeInTheDocument();
  });
});
