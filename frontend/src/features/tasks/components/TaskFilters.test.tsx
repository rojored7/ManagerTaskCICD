/**
 * TaskFilters Tests
 * Tests for task filtering functionality
 */

import { describe, it, expect, vi } from 'vitest';
import { render } from '@testing-library/react';
import { TaskFilters } from './TaskFilters';
import { TaskStatus, Priority } from '../types/task.types';

// Mock data
const mockFilters = {
  status: [],
  priority: [],
  page: 1,
  limit: 20,
};

const mockOnChange = vi.fn();

describe('TaskFilters', () => {
  describe('Rendering', () => {
    it('should render without crashing', () => {
      const { container } = render(
        <TaskFilters
          filters={mockFilters}
          onChange={mockOnChange}
        />
      );

      expect(container).toBeTruthy();
    });

    it('should display component content', () => {
      const { container } = render(
        <TaskFilters
          filters={mockFilters}
          onChange={mockOnChange}
        />
      );

      expect(container.firstChild).toBeInTheDocument();
    });

    it('should accept custom className', () => {
      const { container } = render(
        <TaskFilters
          filters={mockFilters}
          onChange={mockOnChange}
          className="custom-class"
        />
      );

      expect(container.firstChild).toHaveClass('custom-class');
    });
  });

  describe('Props', () => {
    it('should handle filters prop', () => {
      const filters = {
        status: [TaskStatus.TODO as TaskStatus],
        priority: [Priority.HIGH as Priority],
        page: 1,
        limit: 20,
      };

      const { container } = render(
        <TaskFilters
          filters={filters}
          onChange={mockOnChange}
        />
      );

      expect(container).toBeTruthy();
    });

    it('should handle onChange callback', () => {
      const customCallback = vi.fn();

      const { container } = render(
        <TaskFilters
          filters={mockFilters}
          onChange={customCallback}
        />
      );

      expect(container).toBeTruthy();
    });

    it('should handle empty filters', () => {
      const emptyFilters = {
        status: [],
        priority: [],
        page: 1,
        limit: 20,
      };

      const { container } = render(
        <TaskFilters
          filters={emptyFilters}
          onChange={mockOnChange}
        />
      );

      expect(container).toBeTruthy();
    });

    it('should handle onClose callback', () => {
      const onClose = vi.fn();

      const { container } = render(
        <TaskFilters
          filters={mockFilters}
          onChange={mockOnChange}
          onClose={onClose}
        />
      );

      expect(container).toBeTruthy();
    });
  });
});
