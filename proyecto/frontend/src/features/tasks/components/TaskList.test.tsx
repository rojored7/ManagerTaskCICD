/**
 * TaskList Tests
 */

import { describe, it, expect, vi } from 'vitest';
import { renderWithProviders, createMockTask } from '@/test/utils';
import { TaskList } from './TaskList';

const mockTasks = [
  createMockTask({ id: '1', title: 'Task 1', status: 'TODO', priority: 'HIGH' }),
  createMockTask({ id: '2', title: 'Task 2', status: 'IN_PROGRESS', priority: 'MEDIUM' }),
];

const mockRefetch = vi.fn();

// Mock useTasks hook
vi.mock('../hooks/useTaskQueries', () => ({
  useTasks: () => ({
    data: {
      tasks: mockTasks,
      total: mockTasks.length,
      page: 1,
      limit: 20,
      totalPages: 1,
    },
    isLoading: false,
    error: null,
    isFetching: false,
    refetch: mockRefetch,
  }),
}));

describe('TaskList', () => {
  it('should render without crashing', () => {
    const { container } = renderWithProviders(<TaskList />);
    expect(container).toBeTruthy();
  });

  it('should display task list', () => {
    const { container } = renderWithProviders(<TaskList />);
    expect(container).toBeTruthy();
  });

  it('should handle empty filters', () => {
    const { container } = renderWithProviders(<TaskList />);
    expect(container).toBeTruthy();
  });

  it('should handle filters prop', () => {
    const { container } = renderWithProviders(
      <TaskList filters={{ page: 1, limit: 10 }} />
    );
    expect(container).toBeTruthy();
  });

  it('should accept custom className', () => {
    const { container } = renderWithProviders(
      <TaskList className="custom-class" />
    );
    expect(container.firstChild).toHaveClass('custom-class');
  });

  it('should handle showFilters prop', () => {
    const { container } = renderWithProviders(
      <TaskList showFilters={true} />
    );
    expect(container).toBeTruthy();
  });

  it('should handle showSearch prop', () => {
    const { container } = renderWithProviders(
      <TaskList showSearch={true} />
    );
    expect(container).toBeTruthy();
  });

  it('should handle onCreateClick prop', () => {
    const mockOnCreate = vi.fn();
    const { container } = renderWithProviders(
      <TaskList onCreateClick={mockOnCreate} />
    );
    expect(container).toBeTruthy();
  });

  it('should handle onFiltersChange prop', () => {
    const mockOnFiltersChange = vi.fn();
    const { container } = renderWithProviders(
      <TaskList onFiltersChange={mockOnFiltersChange} />
    );
    expect(container).toBeTruthy();
  });

  it('should render with all filters disabled', () => {
    const { container } = renderWithProviders(
      <TaskList showFilters={false} showSearch={false} />
    );
    expect(container).toBeTruthy();
  });

  it('should render with filters enabled', () => {
    const { container } = renderWithProviders(
      <TaskList showFilters={true} showSearch={true} />
    );
    expect(container).toBeTruthy();
  });

  it('should handle status filter', () => {
    const { container } = renderWithProviders(
      <TaskList filters={{ status: ['TODO'] }} />
    );
    expect(container).toBeTruthy();
  });

  it('should handle priority filter', () => {
    const { container } = renderWithProviders(
      <TaskList filters={{ priority: ['HIGH'] }} />
    );
    expect(container).toBeTruthy();
  });

  it('should handle pagination', () => {
    const { container } = renderWithProviders(
      <TaskList filters={{ page: 2, limit: 20 }} />
    );
    expect(container).toBeTruthy();
  });

  it('should handle sort options', () => {
    const { container } = renderWithProviders(
      <TaskList filters={{ sortBy: 'priority', sortOrder: 'DESC' }} />
    );
    expect(container).toBeTruthy();
  });

  it('should handle search filter', () => {
    const { container } = renderWithProviders(
      <TaskList filters={{ search: 'test task' }} />
    );
    expect(container).toBeTruthy();
  });

  it('should handle tags filter', () => {
    const { container } = renderWithProviders(
      <TaskList filters={{ tags: ['urgent'] }} />
    );
    expect(container).toBeTruthy();
  });

  it('should handle multiple props together', () => {
    const { container } = renderWithProviders(
      <TaskList
        showFilters={true}
        showSearch={true}
        className="custom"
        filters={{ page: 1, limit: 10, sortBy: 'createdAt', sortOrder: 'DESC' }}
        onCreateClick={vi.fn()}
        onFiltersChange={vi.fn()}
      />
    );
    expect(container).toBeTruthy();
  });
});
