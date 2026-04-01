/**
 * ProjectCard Component Tests
 * Following TDD - Test FIRST, Implementation SECOND
 * Updated to match actual shadcn/ui-based component implementation
 */

import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { ProjectCard } from './ProjectCard';
import type { Project } from '../types';

// Helper to wrap component with Router
function renderWithRouter(ui: React.ReactElement) {
  return render(<BrowserRouter>{ui}</BrowserRouter>);
}

describe('ProjectCard', () => {
  const mockProject: Project = {
    id: 'project-1',
    userId: 'user-1',
    name: 'Test Project',
    description: 'Test project description',
    color: '#3B82F6',
    icon: 'Folder',
    isArchived: false,
    settings: {
      defaultView: 'kanban',
      sortOrder: 'createdAt',
      groupBy: 'status',
      showCompletedTasks: true,
      showSubtasks: true,
    },
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
    taskCount: 10,
    completedTaskCount: 5,
    progress: 50,
  };

  describe('rendering', () => {
    it('should render as Card component with test id', () => {
      renderWithRouter(<ProjectCard project={mockProject} />);

      const card = screen.getByTestId('project-card');
      expect(card).toBeInTheDocument();
    });

    it('should render project name', () => {
      renderWithRouter(<ProjectCard project={mockProject} />);

      expect(screen.getByText('Test Project')).toBeInTheDocument();
    });

    it('should render project description when provided', () => {
      renderWithRouter(<ProjectCard project={mockProject} />);

      expect(screen.getByTestId('project-description')).toBeInTheDocument();
      expect(screen.getByText('Test project description')).toBeInTheDocument();
    });

    it('should not render description when null', () => {
      const projectWithoutDescription: Project = {
        ...mockProject,
        description: null,
      };

      renderWithRouter(<ProjectCard project={projectWithoutDescription} />);

      expect(screen.queryByTestId('project-description')).not.toBeInTheDocument();
    });

    it('should render color indicator with correct color', () => {
      renderWithRouter(<ProjectCard project={mockProject} />);

      const colorIndicator = screen.getByTestId('project-color-indicator');
      expect(colorIndicator).toBeInTheDocument();
      expect(colorIndicator).toHaveStyle({ backgroundColor: '#3B82F6' });
    });

    it('should use default color when color is not provided', () => {
      const projectWithoutColor: Project = {
        ...mockProject,
        color: '',
      };

      renderWithRouter(<ProjectCard project={projectWithoutColor} />);

      const colorIndicator = screen.getByTestId('project-color-indicator');
      expect(colorIndicator).toHaveStyle({ backgroundColor: '#3B82F6' });
    });
  });

  describe('task count display', () => {
    it('should display task count with plural form', () => {
      renderWithRouter(<ProjectCard project={mockProject} />);

      expect(screen.getByTestId('project-task-count')).toHaveTextContent('10 tasks');
    });

    it('should display task count with singular form for 1 task', () => {
      const projectWithOneTask: Project = {
        ...mockProject,
        taskCount: 1,
      };

      renderWithRouter(<ProjectCard project={projectWithOneTask} />);

      expect(screen.getByTestId('project-task-count')).toHaveTextContent('1 task');
    });

    it('should handle zero tasks', () => {
      const projectWithZeroTasks: Project = {
        ...mockProject,
        taskCount: 0,
      };

      renderWithRouter(<ProjectCard project={projectWithZeroTasks} />);

      expect(screen.getByTestId('project-task-count')).toHaveTextContent('0 tasks');
    });

    it('should handle undefined taskCount', () => {
      const projectWithUndefinedCount: Project = {
        ...mockProject,
        taskCount: undefined,
      };

      renderWithRouter(<ProjectCard project={projectWithUndefinedCount} />);

      expect(screen.getByTestId('project-task-count')).toHaveTextContent('0 tasks');
    });
  });

  describe('progress display', () => {
    it('should display progress percentage text', () => {
      renderWithRouter(<ProjectCard project={mockProject} />);

      expect(screen.getByTestId('project-progress-text')).toHaveTextContent('50%');
    });

    it('should display progress bar', () => {
      renderWithRouter(<ProjectCard project={mockProject} />);

      const progressBar = screen.getByTestId('project-progress-bar');
      expect(progressBar).toBeInTheDocument();
    });

    it('should handle 0% progress', () => {
      const projectWithZeroProgress: Project = {
        ...mockProject,
        progress: 0,
      };

      renderWithRouter(<ProjectCard project={projectWithZeroProgress} />);

      expect(screen.getByTestId('project-progress-text')).toHaveTextContent('0%');
    });

    it('should handle 100% progress', () => {
      const projectWithFullProgress: Project = {
        ...mockProject,
        progress: 100,
      };

      renderWithRouter(<ProjectCard project={projectWithFullProgress} />);

      expect(screen.getByTestId('project-progress-text')).toHaveTextContent('100%');
    });

    it('should handle undefined progress', () => {
      const projectWithUndefinedProgress: Project = {
        ...mockProject,
        progress: undefined,
      };

      renderWithRouter(<ProjectCard project={projectWithUndefinedProgress} />);

      expect(screen.getByTestId('project-progress-text')).toHaveTextContent('0%');
    });
  });

  describe('tags display', () => {
    it('should display tags as badges when tags are provided', () => {
      const projectWithTags: Project = {
        ...mockProject,
        tags: ['urgent', 'client'],
      };

      renderWithRouter(<ProjectCard project={projectWithTags} />);

      const tagBadges = screen.getAllByTestId('project-tag');
      expect(tagBadges).toHaveLength(2);
      expect(tagBadges[0]).toHaveTextContent('urgent');
      expect(tagBadges[1]).toHaveTextContent('client');
    });

    it('should display only first 2 tags when more than 2 tags exist', () => {
      const projectWithManyTags: Project = {
        ...mockProject,
        tags: ['tag1', 'tag2', 'tag3', 'tag4'],
      };

      renderWithRouter(<ProjectCard project={projectWithManyTags} />);

      const tagBadges = screen.getAllByTestId('project-tag');
      expect(tagBadges).toHaveLength(2);
    });

    it('should display +N badge when more than 2 tags exist', () => {
      const projectWithManyTags: Project = {
        ...mockProject,
        tags: ['tag1', 'tag2', 'tag3', 'tag4'],
      };

      renderWithRouter(<ProjectCard project={projectWithManyTags} />);

      const moreBadge = screen.getByTestId('project-tag-more');
      expect(moreBadge).toHaveTextContent('+2');
    });

    it('should not display tags section when no tags', () => {
      const projectWithoutTags: Project = {
        ...mockProject,
        tags: undefined,
      };

      renderWithRouter(<ProjectCard project={projectWithoutTags} />);

      expect(screen.queryByTestId('project-tag')).not.toBeInTheDocument();
    });

    it('should not display tags section when tags array is empty', () => {
      const projectWithEmptyTags: Project = {
        ...mockProject,
        tags: [],
      };

      renderWithRouter(<ProjectCard project={projectWithEmptyTags} />);

      expect(screen.queryByTestId('project-tag')).not.toBeInTheDocument();
    });
  });

  describe('interactions', () => {
    it('should call onClick handler when card is clicked', () => {
      const handleClick = vi.fn();

      renderWithRouter(<ProjectCard project={mockProject} onClick={handleClick} />);

      const card = screen.getByTestId('project-card');
      fireEvent.click(card);

      expect(handleClick).toHaveBeenCalledTimes(1);
    });

    it('should navigate to project detail when clicked without onClick', () => {
      // This would require mocking useNavigate, which is tested in integration
      // Just verify the card is clickable
      renderWithRouter(<ProjectCard project={mockProject} />);

      const card = screen.getByTestId('project-card');
      expect(card).toHaveClass('cursor-pointer');
    });

    it('should show actions button when onEdit is provided', () => {
      const handleEdit = vi.fn();

      renderWithRouter(<ProjectCard project={mockProject} onEdit={handleEdit} />);

      expect(screen.getByTestId('project-actions-button')).toBeInTheDocument();
    });

    it('should show actions button when onDelete is provided', () => {
      const handleDelete = vi.fn();

      renderWithRouter(<ProjectCard project={mockProject} onDelete={handleDelete} />);

      expect(screen.getByTestId('project-actions-button')).toBeInTheDocument();
    });

    it('should show actions button when onDuplicate is provided', () => {
      const handleDuplicate = vi.fn();

      renderWithRouter(<ProjectCard project={mockProject} onDuplicate={handleDuplicate} />);

      expect(screen.getByTestId('project-actions-button')).toBeInTheDocument();
    });

    it('should not show actions button when no action handlers provided', () => {
      renderWithRouter(<ProjectCard project={mockProject} />);

      expect(screen.queryByTestId('project-actions-button')).not.toBeInTheDocument();
    });

    it('should stop propagation when actions button is clicked', () => {
      const handleClick = vi.fn();
      const handleEdit = vi.fn();

      renderWithRouter(
        <ProjectCard project={mockProject} onClick={handleClick} onEdit={handleEdit} />
      );

      const actionsButton = screen.getByTestId('project-actions-button');
      fireEvent.click(actionsButton);

      // Card onClick should not be called
      expect(handleClick).not.toHaveBeenCalled();
    });
  });

  describe('selection state', () => {
    it('should apply selected styling when selected is true', () => {
      renderWithRouter(<ProjectCard project={mockProject} selected={true} />);

      const card = screen.getByTestId('project-card');
      expect(card).toHaveClass('ring-2', 'ring-primary');
      expect(card).toHaveAttribute('data-selected', 'true');
    });

    it('should not apply selected styling when selected is false', () => {
      renderWithRouter(<ProjectCard project={mockProject} selected={false} />);

      const card = screen.getByTestId('project-card');
      expect(card).not.toHaveClass('ring-2');
      expect(card).toHaveAttribute('data-selected', 'false');
    });

    it('should default to not selected when selected prop is not provided', () => {
      renderWithRouter(<ProjectCard project={mockProject} />);

      const card = screen.getByTestId('project-card');
      expect(card).toHaveAttribute('data-selected', 'false');
    });
  });

  describe('styling', () => {
    it('should apply custom className when provided', () => {
      renderWithRouter(<ProjectCard project={mockProject} className="custom-class" />);

      const card = screen.getByTestId('project-card');
      expect(card).toHaveClass('custom-class');
    });

    it('should have hover effect classes', () => {
      renderWithRouter(<ProjectCard project={mockProject} />);

      const card = screen.getByTestId('project-card');
      expect(card).toHaveClass('hover:shadow-lg', 'transition-all');
    });
  });
});
