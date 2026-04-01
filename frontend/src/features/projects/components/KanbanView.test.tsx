/**
 * KanbanView Component Tests
 * TDD: Write tests FIRST, then implement the component
 */

import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { KanbanView } from './KanbanView';
import type { KanbanViewData } from '../types';

describe('KanbanView', () => {
  const mockKanbanData: KanbanViewData = {
    projectId: 'project-1',
    columns: [
      {
        status: 'TODO',
        label: 'To Do',
        color: '#3B82F6',
        tasks: [
          {
            id: 'task-1',
            title: 'Task 1',
            description: 'Description 1',
            status: 'TODO',
            priority: 'HIGH',
            dueDate: '2026-04-01',
            tags: ['frontend'],
            assignedTo: 'user-1',
          },
          {
            id: 'task-2',
            title: 'Task 2',
            description: null,
            status: 'TODO',
            priority: 'MEDIUM',
            dueDate: null,
            tags: [],
            assignedTo: null,
          },
        ],
      },
      {
        status: 'IN_PROGRESS',
        label: 'In Progress',
        color: '#F59E0B',
        tasks: [
          {
            id: 'task-3',
            title: 'Task 3',
            description: 'Description 3',
            status: 'IN_PROGRESS',
            priority: 'URGENT',
            dueDate: '2026-03-31',
            tags: ['backend'],
            assignedTo: 'user-2',
          },
        ],
      },
      {
        status: 'DONE',
        label: 'Done',
        color: '#10B981',
        tasks: [],
      },
    ],
  };

  const mockOnTaskClick = vi.fn();
  const mockOnStatusChange = vi.fn();

  beforeEach(() => {
    mockOnTaskClick.mockClear();
    mockOnStatusChange.mockClear();
  });

  describe('Rendering', () => {
    it('should render all columns', () => {
      render(<KanbanView data={mockKanbanData} />);

      expect(screen.getByText('To Do')).toBeInTheDocument();
      expect(screen.getByText('In Progress')).toBeInTheDocument();
      expect(screen.getByText('Done')).toBeInTheDocument();
    });

    it('should display task count for each column', () => {
      render(<KanbanView data={mockKanbanData} />);

      expect(screen.getByTestId('column-TODO')).toHaveTextContent('2');
      expect(screen.getByTestId('column-IN_PROGRESS')).toHaveTextContent('1');
      expect(screen.getByTestId('column-DONE')).toHaveTextContent('0');
    });

    it('should render all tasks in correct columns', () => {
      render(<KanbanView data={mockKanbanData} />);

      expect(screen.getByText('Task 1')).toBeInTheDocument();
      expect(screen.getByText('Task 2')).toBeInTheDocument();
      expect(screen.getByText('Task 3')).toBeInTheDocument();
    });

    it('should show empty state message when column has no tasks', () => {
      render(<KanbanView data={mockKanbanData} />);

      const doneColumn = screen.getByTestId('column-DONE');
      expect(doneColumn).toHaveTextContent('No tasks');
    });

    it('should display loading state', () => {
      render(<KanbanView data={mockKanbanData} loading />);

      expect(screen.getByText(/loading/i)).toBeInTheDocument();
    });

    it('should display error state', () => {
      render(<KanbanView error="Failed to load kanban data" />);

      expect(screen.getByText(/failed to load kanban data/i)).toBeInTheDocument();
    });
  });

  describe('Task Cards', () => {
    it('should display task priority badges', () => {
      render(<KanbanView data={mockKanbanData} />);

      expect(screen.getByText('HIGH')).toBeInTheDocument();
      expect(screen.getByText('MEDIUM')).toBeInTheDocument();
      expect(screen.getByText('URGENT')).toBeInTheDocument();
    });

    it('should display task tags', () => {
      render(<KanbanView data={mockKanbanData} />);

      expect(screen.getByText('frontend')).toBeInTheDocument();
      expect(screen.getByText('backend')).toBeInTheDocument();
    });

    it('should display due dates', () => {
      render(<KanbanView data={mockKanbanData} />);

      // The dates should be present as text content
      const dates = screen.getAllByText(/\w+ \d{2}, \d{4}/);
      expect(dates.length).toBeGreaterThan(0);

      // Check for specific dates (more flexible matching)
      expect(screen.getByText('Apr 01, 2026')).toBeInTheDocument();
      expect(screen.getByText('Mar 31, 2026')).toBeInTheDocument();
    });

    it('should call onTaskClick when task is clicked', () => {
      render(<KanbanView data={mockKanbanData} onTaskClick={mockOnTaskClick} />);

      const taskCard = screen.getByText('Task 1').closest('[data-testid^="task-card"]');
      fireEvent.click(taskCard!);

      expect(mockOnTaskClick).toHaveBeenCalledWith('task-1');
    });
  });

  describe('Drag and Drop', () => {
    it('should have draggable tasks', () => {
      render(<KanbanView data={mockKanbanData} />);

      const taskCard = screen.getByTestId('task-card-task-1');
      expect(taskCard).toHaveAttribute('draggable', 'true');
    });

    it('should have droppable columns', () => {
      render(<KanbanView data={mockKanbanData} />);

      const todoColumn = screen.getByTestId('column-TODO');
      expect(todoColumn).toHaveAttribute('data-droppable', 'true');
    });

    it('should call onStatusChange when task is dropped in new column', async () => {
      render(<KanbanView data={mockKanbanData} onStatusChange={mockOnStatusChange} />);

      const taskCard = screen.getByTestId('task-card-task-1');
      const inProgressColumn = screen.getByTestId('column-IN_PROGRESS');

      // Simulate drag start
      fireEvent.dragStart(taskCard);

      // Simulate drop
      fireEvent.drop(inProgressColumn);

      await waitFor(() => {
        expect(mockOnStatusChange).toHaveBeenCalledWith('task-1', 'IN_PROGRESS');
      });
    });
  });

  describe('Empty State', () => {
    it('should show empty kanban message when no columns', () => {
      const emptyData: KanbanViewData = {
        projectId: 'project-1',
        columns: [],
      };

      render(<KanbanView data={emptyData} />);

      expect(screen.getByText(/no columns/i)).toBeInTheDocument();
    });
  });
});
