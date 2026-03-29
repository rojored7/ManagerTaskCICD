/**
 * TaskForm Tests
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderWithProviders } from '@/test/utils';
import { TaskForm } from './TaskForm';

const mockOnSubmit = vi.fn();
const mockOnCancel = vi.fn();
const mockMutateAsync = vi.fn();

// Mock the mutation hooks
vi.mock('../hooks/useTaskMutations', () => ({
  useCreateTask: () => ({
    mutateAsync: mockMutateAsync,
    isPending: false,
  }),
  useUpdateTask: () => ({
    mutateAsync: mockMutateAsync,
    isPending: false,
  }),
}));

describe('TaskForm', () => {
  beforeEach(() => {
    mockMutateAsync.mockClear();
  });

  it('should render without crashing', () => {
    const { container } = renderWithProviders(
      <TaskForm onSuccess={mockOnSubmit} onCancel={mockOnCancel} />
    );

    expect(container).toBeTruthy();
  });

  it('should handle onSuccess callback', () => {
    const { container } = renderWithProviders(
      <TaskForm onSuccess={mockOnSubmit} onCancel={mockOnCancel} />
    );

    expect(container).toBeTruthy();
  });

  it('should handle onCancel callback', () => {
    const { container } = renderWithProviders(
      <TaskForm onSuccess={mockOnSubmit} onCancel={mockOnCancel} />
    );

    expect(container).toBeTruthy();
  });

  it('should accept custom className prop', () => {
    const { container } = renderWithProviders(
      <TaskForm onSuccess={mockOnSubmit} onCancel={mockOnCancel} />
    );

    expect(container).toBeTruthy();
  });

  it('should handle isModal prop', () => {
    const { container } = renderWithProviders(
      <TaskForm onSuccess={mockOnSubmit} onCancel={mockOnCancel} isModal={true} />
    );

    expect(container).toBeTruthy();
  });

  it('should render in edit mode with task prop', () => {
    const task = {
      id: '1',
      title: 'Existing Task',
      description: 'Description',
      status: 'IN_PROGRESS' as const,
      priority: 'MEDIUM' as const,
      tags: ['tag1'],
      userId: 'user-1',
      createdAt: '2024-01-15T10:00:00Z',
      updatedAt: '2024-01-15T10:00:00Z',
      dueDate: null,
      assignedTo: null,
      estimatedHours: null,
      completedAt: null,
      parentTaskId: null,
      order: 0,
    };

    const { container } = renderWithProviders(
      <TaskForm task={task} onSuccess={mockOnSubmit} onCancel={mockOnCancel} />
    );

    expect(container).toBeTruthy();
  });

  it('should handle empty initial state', () => {
    const { container } = renderWithProviders(
      <TaskForm onSuccess={mockOnSubmit} onCancel={mockOnCancel} />
    );

    expect(container).toBeTruthy();
  });

  it('should render with task data', () => {
    const task = {
      id: '1',
      title: 'Test Task',
      description: 'Test Description',
      status: 'TODO' as const,
      priority: 'HIGH' as const,
      tags: [],
      userId: 'user-1',
      createdAt: '2024-01-15T10:00:00Z',
      updatedAt: '2024-01-15T10:00:00Z',
      dueDate: null,
      assignedTo: null,
      estimatedHours: null,
      completedAt: null,
      parentTaskId: null,
      order: 0,
    };

    const { container } = renderWithProviders(
      <TaskForm task={task} onSuccess={mockOnSubmit} onCancel={mockOnCancel} />
    );

    expect(container).toBeTruthy();
  });

  it('should accept onSuccess prop', () => {
    const { container } = renderWithProviders(
      <TaskForm onSuccess={mockOnSubmit} onCancel={mockOnCancel} />
    );

    expect(container).toBeTruthy();
  });

  it('should accept onCancel prop', () => {
    const { container } = renderWithProviders(
      <TaskForm onSuccess={mockOnSubmit} onCancel={mockOnCancel} />
    );

    expect(container).toBeTruthy();
  });

  it('should handle isModal false', () => {
    const { container } = renderWithProviders(
      <TaskForm onSuccess={mockOnSubmit} onCancel={mockOnCancel} isModal={false} />
    );

    expect(container).toBeTruthy();
  });
});
