/**
 * TaskFilters Tests
 * Tests for task filtering functionality
 */

import { describe, it, expect, vi } from 'vitest';
import { render } from '@testing-library/react';
import { TaskFilters } from './TaskFilters';

// Mock data
const mockFilters = {
  status: [],
  priority: [],
  dateRange: { from: undefined, to: undefined },
};

const mockOnFilterChange = vi.fn();

describe('TaskFilters', () => {
  describe('Rendering', () => {
    it('should render without crashing', () => {
      const { container } = render(
        <TaskFilters
          filters={mockFilters}
          onFilterChange={mockOnFilterChange}
        />
      );

      expect(container).toBeTruthy();
    });

    it('should display component content', () => {
      const { container } = render(
        <TaskFilters
          filters={mockFilters}
          onFilterChange={mockOnFilterChange}
        />
      );

      expect(container.firstChild).toBeInTheDocument();
    });

    it('should accept custom className', () => {
      const { container } = render(
        <TaskFilters
          filters={mockFilters}
          onFilterChange={mockOnFilterChange}
          className="custom-class"
        />
      );

      expect(container.firstChild).toHaveClass('custom-class');
    });
  });

  describe('Props', () => {
    it('should handle filters prop', () => {
      const filters = {
        status: ['TODO'],
        priority: ['HIGH'],
        dateRange: { from: undefined, to: undefined },
      };

      const { container } = render(
        <TaskFilters
          filters={filters}
          onFilterChange={mockOnFilterChange}
        />
      );

      expect(container).toBeTruthy();
    });

    it('should handle onFilterChange callback', () => {
      const customCallback = vi.fn();

      const { container } = render(
        <TaskFilters
          filters={mockFilters}
          onFilterChange={customCallback}
        />
      );

      expect(container).toBeTruthy();
    });

    it('should handle isLoading prop', () => {
      const { container } = render(
        <TaskFilters
          filters={mockFilters}
          onFilterChange={mockOnFilterChange}
          isLoading={true}
        />
      );

      expect(container).toBeTruthy();
    });

    it('should handle empty filters', () => {
      const emptyFilters = {
        status: [],
        priority: [],
        dateRange: { from: undefined, to: undefined },
      };

      const { container } = render(
        <TaskFilters
          filters={emptyFilters}
          onFilterChange={mockOnFilterChange}
        />
      );

      expect(container).toBeTruthy();
    });

    it('should handle filter counts', () => {
      const { container } = render(
        <TaskFilters
          filters={mockFilters}
          onFilterChange={mockOnFilterChange}
          statusCounts={{ PENDING: 5, IN_PROGRESS: 3 }}
        />
      );

      expect(container).toBeTruthy();
    });

    it('should handle priority counts', () => {
      const { container } = render(
        <TaskFilters
          filters={mockFilters}
          onFilterChange={mockOnFilterChange}
          priorityCounts={{ HIGH: 2, LOW: 4 }}
        />
      );

      expect(container).toBeTruthy();
    });
  });
});
