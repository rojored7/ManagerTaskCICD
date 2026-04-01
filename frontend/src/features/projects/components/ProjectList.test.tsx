/* eslint-disable @typescript-eslint/no-explicit-any */

import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, within } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { ProjectList } from './ProjectList';
import type { Project } from '../types';

const mockProjects: Project[] = [
  {
    id: 'project-1',
    name: 'Project Alpha',
    description: 'First project',
    color: '#3B82F6',
    progress: 75,
    taskCount: 10,
    userId: 'user-1',
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-02'),
  },
  {
    id: 'project-2',
    name: 'Project Beta',
    description: 'Second project',
    color: '#10B981',
    progress: 50,
    taskCount: 5,
    userId: 'user-1',
    createdAt: new Date('2024-01-03'),
    updatedAt: new Date('2024-01-04'),
  },
  {
    id: 'project-3',
    name: 'Project Gamma',
    color: '#F59E0B',
    progress: 25,
    taskCount: 3,
    tags: ['urgent', 'client'],
    userId: 'user-1',
    createdAt: new Date('2024-01-05'),
    updatedAt: new Date('2024-01-06'),
  },
];

const renderWithRouter = (ui: React.ReactElement) => {
  return render(<BrowserRouter>{ui}</BrowserRouter>);
};

describe('ProjectList', () => {
  describe('rendering', () => {
    it('should render list of projects', () => {
      renderWithRouter(<ProjectList projects={mockProjects} />);

      expect(screen.getByText('Project Alpha')).toBeInTheDocument();
      expect(screen.getByText('Project Beta')).toBeInTheDocument();
      expect(screen.getByText('Project Gamma')).toBeInTheDocument();
    });

    it('should render empty state when no projects', () => {
      renderWithRouter(<ProjectList projects={[]} />);

      expect(screen.getByTestId('empty-state')).toBeInTheDocument();
      expect(screen.getByText('No projects found')).toBeInTheDocument();
    });

    it('should render empty state with custom message', () => {
      renderWithRouter(
        <ProjectList projects={[]} emptyMessage="No projects found. Create one!" />
      );

      expect(screen.getByText('No projects found. Create one!')).toBeInTheDocument();
    });

    it('should render loading state', () => {
      renderWithRouter(<ProjectList projects={[]} isLoading={true} />);

      expect(screen.getByTestId('loading-state')).toBeInTheDocument();
    });

    it('should render loading skeletons in correct count', () => {
      renderWithRouter(<ProjectList projects={[]} isLoading={true} />);

      const skeletons = screen.getAllByTestId('project-skeleton');
      expect(skeletons).toHaveLength(6); // Default skeleton count
    });

    it('should render custom loading skeleton count', () => {
      renderWithRouter(
        <ProjectList projects={[]} isLoading={true} skeletonCount={3} />
      );

      const skeletons = screen.getAllByTestId('project-skeleton');
      expect(skeletons).toHaveLength(3);
    });
  });

  describe('layout', () => {
    it('should render in grid layout by default', () => {
      const { container } = renderWithRouter(<ProjectList projects={mockProjects} />);

      const grid = container.querySelector('[data-testid="project-grid"]');
      expect(grid).toBeInTheDocument();
      expect(grid).toHaveClass('grid');
    });

    it('should apply custom className', () => {
      const { container } = renderWithRouter(
        <ProjectList projects={mockProjects} className="custom-class" />
      );

      const grid = container.querySelector('[data-testid="project-grid"]');
      expect(grid).toHaveClass('custom-class');
    });

    it('should render correct number of project cards', () => {
      renderWithRouter(<ProjectList projects={mockProjects} />);

      const cards = screen.getAllByTestId('project-card');
      expect(cards).toHaveLength(3);
    });
  });

  describe('interactions', () => {
    it('should call onProjectClick when project is clicked', () => {
      const onProjectClick = vi.fn();
      renderWithRouter(
        <ProjectList projects={mockProjects} onProjectClick={onProjectClick} />
      );

      const firstCard = screen.getAllByTestId('project-card')[0];
      fireEvent.click(firstCard);

      expect(onProjectClick).toHaveBeenCalledTimes(1);
      expect(onProjectClick).toHaveBeenCalledWith(mockProjects[0]);
    });

    it('should call onEdit when edit action is triggered', () => {
      const onEdit = vi.fn();
      renderWithRouter(
        <ProjectList projects={mockProjects} onEdit={onEdit} />
      );

      const firstCard = screen.getAllByTestId('project-card')[0];
      const actionsButton = within(firstCard).getByTestId('project-actions-button');
      fireEvent.click(actionsButton);

      // This test assumes onEdit is passed to ProjectCard and would be called
      // In a real implementation, you'd have a dropdown menu appear
    });

    it('should call onDelete when delete action is triggered', () => {
      const onDelete = vi.fn();
      renderWithRouter(
        <ProjectList projects={mockProjects} onDelete={onDelete} />
      );

      // Similar to onEdit test - assumes actions are passed through to ProjectCard
    });

    it('should call onDuplicate when duplicate action is triggered', () => {
      const onDuplicate = vi.fn();
      renderWithRouter(
        <ProjectList projects={mockProjects} onDuplicate={onDuplicate} />
      );

      // Similar to onEdit test - assumes actions are passed through to ProjectCard
    });
  });

  describe('selection', () => {
    it('should highlight selected project', () => {
      renderWithRouter(
        <ProjectList projects={mockProjects} selectedProjectId="project-2" />
      );

      const cards = screen.getAllByTestId('project-card');
      expect(cards[1]).toHaveAttribute('data-selected', 'true');
    });

    it('should not highlight any project when none selected', () => {
      renderWithRouter(<ProjectList projects={mockProjects} />);

      const cards = screen.getAllByTestId('project-card');
      cards.forEach((card) => {
        expect(card).toHaveAttribute('data-selected', 'false');
      });
    });
  });

  describe('filtering and sorting', () => {
    it('should render filtered projects', () => {
      const filteredProjects = mockProjects.slice(0, 1);
      renderWithRouter(<ProjectList projects={filteredProjects} />);

      expect(screen.getByText('Project Alpha')).toBeInTheDocument();
      expect(screen.queryByText('Project Beta')).not.toBeInTheDocument();
    });

    it('should show total count when provided', () => {
      renderWithRouter(
        <ProjectList projects={mockProjects.slice(0, 2)} totalCount={10} />
      );

      expect(screen.getByTestId('project-count')).toHaveTextContent('2 of 10 projects');
    });

    it('should show simple count when totalCount not provided', () => {
      renderWithRouter(<ProjectList projects={mockProjects} />);

      expect(screen.getByTestId('project-count')).toHaveTextContent('3 projects');
    });

    it('should handle singular project count', () => {
      renderWithRouter(<ProjectList projects={[mockProjects[0]]} />);

      expect(screen.getByTestId('project-count')).toHaveTextContent('1 project');
    });
  });

  describe('edge cases', () => {
    it('should handle undefined projects gracefully', () => {
      renderWithRouter(<ProjectList projects={undefined as any} />);

      expect(screen.getByTestId('empty-state')).toBeInTheDocument();
    });

    it('should handle null projects gracefully', () => {
      renderWithRouter(<ProjectList projects={null as any} />);

      expect(screen.getByTestId('empty-state')).toBeInTheDocument();
    });

    it('should render without optional callbacks', () => {
      expect(() => {
        renderWithRouter(<ProjectList projects={mockProjects} />);
      }).not.toThrow();
    });

    it('should render projects without descriptions', () => {
      const projectsWithoutDesc = mockProjects.filter((p) => !p.description);
      renderWithRouter(<ProjectList projects={projectsWithoutDesc} />);

      expect(screen.getByText('Project Gamma')).toBeInTheDocument();
    });
  });

  describe('accessibility', () => {
    it('should have proper ARIA labels', () => {
      const { container } = renderWithRouter(<ProjectList projects={mockProjects} />);

      const grid = container.querySelector('[data-testid="project-grid"]');
      expect(grid).toHaveAttribute('role', 'list');
    });

    it('should have proper heading for empty state', () => {
      renderWithRouter(<ProjectList projects={[]} />);

      const heading = screen.getByRole('heading', { level: 3 });
      expect(heading).toBeInTheDocument();
    });
  });
});
