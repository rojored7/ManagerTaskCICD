import { ProjectCard } from './ProjectCard';
import { Skeleton } from '@/components/ui/Skeleton';
import type { Project } from '../types';

interface ProjectListProps {
  projects: Project[];
  isLoading?: boolean;
  skeletonCount?: number;
  emptyMessage?: string;
  selectedProjectId?: string;
  totalCount?: number;
  className?: string;
  onProjectClick?: (project: Project) => void;
  onEdit?: (project: Project) => void;
  onDelete?: (project: Project) => void;
  onDuplicate?: (project: Project) => void;
}

export function ProjectList({
  projects,
  isLoading = false,
  skeletonCount = 6,
  emptyMessage = 'No projects yet. Create your first project to get started!',
  selectedProjectId,
  totalCount,
  className = '',
  onProjectClick,
  onEdit,
  onDelete,
  onDuplicate,
}: ProjectListProps) {
  // Handle null or undefined projects
  const safeProjects = projects || [];

  // Loading state
  if (isLoading) {
    return (
      <div className="space-y-4" data-testid="loading-state">
        <div
          className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 ${className}`}
          role="list"
        >
          {Array.from({ length: skeletonCount }).map((_, index) => (
            <div
              key={index}
              data-testid="project-skeleton"
              className="space-y-3"
            >
              <Skeleton className="h-40 w-full rounded-lg" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Empty state
  if (safeProjects.length === 0) {
    return (
      <div
        className="flex flex-col items-center justify-center py-12 px-4 text-center"
        data-testid="empty-state"
      >
        <div className="rounded-full bg-muted p-4 mb-4">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-12 w-12 text-muted-foreground"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"
            />
          </svg>
        </div>
        <h3 className="text-lg font-semibold mb-2">No projects found</h3>
        <p className="text-sm text-muted-foreground max-w-md">
          {emptyMessage}
        </p>
      </div>
    );
  }

  // Count text
  const countText =
    totalCount !== undefined
      ? `${safeProjects.length} of ${totalCount} project${totalCount !== 1 ? 's' : ''}`
      : `${safeProjects.length} project${safeProjects.length !== 1 ? 's' : ''}`;

  // Projects list
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="text-sm text-muted-foreground" data-testid="project-count">
          {countText}
        </div>
      </div>

      <div
        className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 ${className}`}
        data-testid="project-grid"
        role="list"
      >
        {safeProjects.map((project) => (
          <ProjectCard
            key={project.id}
            project={project}
            selected={selectedProjectId === project.id}
            onClick={onProjectClick ? () => onProjectClick(project) : undefined}
            onEdit={onEdit}
            onDelete={onDelete}
            onDuplicate={onDuplicate}
          />
        ))}
      </div>
    </div>
  );
}
