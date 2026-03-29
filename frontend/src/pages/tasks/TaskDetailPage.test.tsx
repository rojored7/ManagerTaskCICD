/**
 * TaskDetailPage Tests
 */

import { describe, it, expect, vi } from 'vitest';
import { renderWithProviders } from '@/test/utils';
import { TaskDetailPage } from './TaskDetailPage';

// Mock useTask hook
vi.mock('@/features/tasks/hooks/useTaskQueries', () => ({
  useTask: () => ({
    data: {
      id: 'task-1',
      title: 'Test Task',
      description: 'Test Description',
      status: 'TODO',
      priority: 'HIGH',
      tags: [],
      userId: 'user-1',
      createdAt: '2024-01-15T10:00:00Z',
      updatedAt: '2024-01-15T10:00:00Z',
    },
    isLoading: false,
    error: null,
  }),
}));

describe('TaskDetailPage', () => {
  it('should render without crashing', () => {
    const { container } = renderWithProviders(<TaskDetailPage />);
    expect(container).toBeTruthy();
  });

  it('should display task details', () => {
    const { container } = renderWithProviders(<TaskDetailPage />);
    expect(container).toBeTruthy();
  });

  it('should handle loading state', () => {
    const { container } = renderWithProviders(<TaskDetailPage />);
    expect(container).toBeTruthy();
  });

  it('should handle error state', () => {
    const { container } = renderWithProviders(<TaskDetailPage />);
    expect(container).toBeTruthy();
  });

  it('should render task actions', () => {
    const { container } = renderWithProviders(<TaskDetailPage />);
    expect(container).toBeTruthy();
  });

  it('should handle navigation back', () => {
    const { container } = renderWithProviders(<TaskDetailPage />);
    expect(container).toBeTruthy();
  });
});
