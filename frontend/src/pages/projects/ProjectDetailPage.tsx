/**
 * ProjectDetailPage
 * Page for viewing and managing a single project
 */

import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { Progress } from '@/components/ui/Progress';
import { KanbanView } from '@/features/projects/components/KanbanView';
import { ListView } from '@/features/projects/components/ListView';
import { CalendarView } from '@/features/projects/components/CalendarView';
import { useProject } from '@/features/projects/hooks/useProjects';
import { useProjectViews } from '@/features/projects/hooks/useProjectViews';
import { ArrowLeft, Edit, FolderKanban, List, Calendar } from 'lucide-react';

type ViewType = 'kanban' | 'list' | 'calendar';

export function ProjectDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: project, isLoading, error } = useProject(id);
  const {
    kanbanView,
    listView,
    calendarView,
    isLoading: viewsLoading,
  } = useProjectViews(id);

  const [activeView, setActiveView] = useState<ViewType>(
    project?.settings?.defaultView || 'kanban'
  );

  if (isLoading) {
    return (
      <div className="container mx-auto py-8 px-4">
        <div className="text-center py-12">
          <div className="text-gray-500">Loading project...</div>
        </div>
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="container mx-auto py-8 px-4">
        <div className="text-center py-12">
          <div className="bg-danger-50 border border-danger-200 text-danger-700 px-4 py-3 rounded-lg inline-block">
            Project not found
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="mb-6">
        <div className="flex items-center gap-4 mb-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate('/projects')}
            aria-label="Back to projects"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="flex-1">
            <div className="flex items-center gap-3">
              <div
                className="w-4 h-4 rounded-full"
                style={{ backgroundColor: project.color }}
              />
              <h1 className="text-3xl font-bold">{project.name}</h1>
            </div>
            {project.description && (
              <p className="text-gray-600 mt-2">{project.description}</p>
            )}
          </div>
          <Button variant="outline" onClick={() => navigate(`/projects/${id}/edit`)}>
            <Edit className="w-4 h-4 mr-2" />
            Edit
          </Button>
        </div>

        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-600">{project.taskCount || 0} tasks</span>
          </div>
          <div className="flex-1 max-w-xs">
            <div className="flex items-center gap-2">
              <Progress value={project.progress || 0} className="flex-1" />
              <span className="text-sm text-gray-600">{project.progress || 0}%</span>
            </div>
          </div>
        </div>
      </div>

      <div className="mb-6">
        <div className="border-b border-gray-200">
          <nav className="flex gap-4" role="tablist">
            <button
              role="tab"
              aria-selected={activeView === 'kanban'}
              onClick={() => setActiveView('kanban')}
              className={`flex items-center gap-2 px-4 py-2 border-b-2 transition-colors ${
                activeView === 'kanban'
                  ? 'border-primary-600 text-primary-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              <FolderKanban className="w-4 h-4" />
              Kanban
            </button>
            <button
              role="tab"
              aria-selected={activeView === 'list'}
              onClick={() => setActiveView('list')}
              className={`flex items-center gap-2 px-4 py-2 border-b-2 transition-colors ${
                activeView === 'list'
                  ? 'border-primary-600 text-primary-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              <List className="w-4 h-4" />
              List
            </button>
            <button
              role="tab"
              aria-selected={activeView === 'calendar'}
              onClick={() => setActiveView('calendar')}
              className={`flex items-center gap-2 px-4 py-2 border-b-2 transition-colors ${
                activeView === 'calendar'
                  ? 'border-primary-600 text-primary-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              <Calendar className="w-4 h-4" />
              Calendar
            </button>
          </nav>
        </div>
      </div>

      <div>
        {activeView === 'kanban' && (
          <KanbanView
            data={kanbanView}
            loading={viewsLoading}
            onTaskClick={(taskId) => navigate(`/tasks/${taskId}`)}
          />
        )}
        {activeView === 'list' && (
          <ListView
            data={listView}
            loading={viewsLoading}
            onTaskClick={(taskId) => navigate(`/tasks/${taskId}`)}
          />
        )}
        {activeView === 'calendar' && (
          <CalendarView
            data={calendarView}
            loading={viewsLoading}
            onTaskClick={(taskId) => navigate(`/tasks/${taskId}`)}
          />
        )}
      </div>
    </div>
  );
}
