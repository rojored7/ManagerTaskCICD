import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Progress } from '@/components/ui/Progress';
import { Button } from '@/components/ui/Button';
import { MoreVertical, Folder } from 'lucide-react';
import type { Project } from '../types';

interface ProjectCardProps {
  project: Project;
  onClick?: () => void;
  onEdit?: (project: Project) => void;
  onDelete?: (project: Project) => void;
  onDuplicate?: (project: Project) => void;
  selected?: boolean;
  className?: string;
}

export function ProjectCard({
  project,
  onClick,
  onEdit,
  onDelete,
  onDuplicate,
  selected = false,
  className = '',
}: ProjectCardProps) {
  const navigate = useNavigate();

  const handleClick = () => {
    if (onClick) {
      onClick();
    } else {
      navigate(`/projects/${project.id}`);
    }
  };

  const taskCountText = `${project.taskCount || 0} task${
    (project.taskCount || 0) !== 1 ? 's' : ''
  }`;
  const progressPercent = project.progress || 0;

  return (
    <Card
      className={`cursor-pointer transition-all hover:shadow-lg ${
        selected ? 'ring-2 ring-primary' : ''
      } ${className}`}
      onClick={handleClick}
      data-testid="project-card"
      data-selected={selected}
    >
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2 flex-1">
            <div
              className="w-3 h-3 rounded-full flex-shrink-0"
              style={{ backgroundColor: project.color || '#3B82F6' }}
              data-testid="project-color-indicator"
            />
            <CardTitle className="text-lg line-clamp-1">
              {project.name}
            </CardTitle>
          </div>
          {(onEdit || onDelete || onDuplicate) && (
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 -mt-1"
              onClick={(e) => {
                e.stopPropagation();
                onEdit?.(project);
              }}
              data-testid="project-actions-button"
            >
              <MoreVertical className="h-4 w-4" />
            </Button>
          )}
        </div>
      </CardHeader>

      <CardContent className="space-y-3">
        {project.description && (
          <p
            className="text-sm text-muted-foreground line-clamp-2"
            data-testid="project-description"
          >
            {project.description}
          </p>
        )}

        <div className="space-y-1">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Progress</span>
            <span
              className="font-medium"
              data-testid="project-progress-text"
            >
              {progressPercent}%
            </span>
          </div>
          <Progress
            value={progressPercent}
            className="h-2"
            data-testid="project-progress-bar"
          />
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Folder className="h-4 w-4" />
            <span data-testid="project-task-count">{taskCountText}</span>
          </div>

          {project.tags && project.tags.length > 0 && (
            <div className="flex gap-1">
              {project.tags.slice(0, 2).map((tag) => (
                <Badge
                  key={tag}
                  variant="secondary"
                  className="text-xs"
                  data-testid="project-tag"
                >
                  {tag}
                </Badge>
              ))}
              {project.tags.length > 2 && (
                <Badge
                  variant="secondary"
                  className="text-xs"
                  data-testid="project-tag-more"
                >
                  +{project.tags.length - 2}
                </Badge>
              )}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
