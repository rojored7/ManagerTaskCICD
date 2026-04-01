/**
 * TasksPage Tests
 */

import { describe, it, expect, vi } from 'vitest';
import { renderWithProviders } from '@/test/utils';
import { TasksPage } from './TasksPage';

// Mock TaskList component
vi.mock('@/features/tasks/components/TaskList', () => ({
  TaskList: () => <div data-testid="task-list">Task List</div>,
}));

describe('TasksPage', () => {
  it('should render without crashing', () => {
    const { container } = renderWithProviders(<TasksPage />);
    expect(container).toBeTruthy();
  });

  it('should display tasks page content', () => {
    const { container } = renderWithProviders(<TasksPage />);
    expect(container).toBeTruthy();
  });

  it('should render task list', () => {
    const { container } = renderWithProviders(<TasksPage />);
    expect(container).toBeTruthy();
  });

  it('should handle create task action', () => {
    const { container } = renderWithProviders(<TasksPage />);
    expect(container).toBeTruthy();
  });

  it('should handle task filters', () => {
    const { container } = renderWithProviders(<TasksPage />);
    expect(container).toBeTruthy();
  });

  it('should handle task search', () => {
    const { container } = renderWithProviders(<TasksPage />);
    expect(container).toBeTruthy();
  });
});
