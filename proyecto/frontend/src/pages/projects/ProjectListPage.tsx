/**
 * ProjectListPage
 * Page for displaying and managing projects
 */

import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { ProjectList } from '@/features/projects/components/ProjectList';
import { ProjectForm } from '@/features/projects/components/ProjectForm';
import { useProjects } from '@/features/projects/hooks/useProjects';
import { Plus } from 'lucide-react';
import type { CreateProjectDto } from '@/features/projects/types';

export function ProjectListPage() {
  const [showCreateForm, setShowCreateForm] = useState(false);
  const { projects, isLoading, error, createProject } = useProjects();

  const handleCreateProject = (data: CreateProjectDto) => {
    createProject.mutate(data, {
      onSuccess: () => {
        setShowCreateForm(false);
      },
    });
  };

  if (showCreateForm) {
    return (
      <div className="container mx-auto py-8 px-4">
        <div className="max-w-2xl mx-auto">
          <ProjectForm
            onSubmit={handleCreateProject}
            onCancel={() => setShowCreateForm(false)}
            loading={createProject.isPending}
            error={createProject.error?.message}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold">My Projects</h1>
        <Button onClick={() => setShowCreateForm(true)}>
          <Plus className="w-4 h-4 mr-2" />
          New Project
        </Button>
      </div>

      {isLoading && (
        <div className="text-center py-12">
          <div className="text-gray-500">Loading projects...</div>
        </div>
      )}

      {error && (
        <div className="text-center py-12">
          <div className="bg-danger-50 border border-danger-200 text-danger-700 px-4 py-3 rounded-lg inline-block">
            Failed to load projects: {error.message}
          </div>
        </div>
      )}

      {!isLoading && !error && projects && projects.items.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-500 mb-4">
            No projects yet. Create your first project to get started.
          </p>
          <Button onClick={() => setShowCreateForm(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Create First Project
          </Button>
        </div>
      )}

      {!isLoading && !error && projects && projects.items.length > 0 && (
        <ProjectList projects={projects.items} />
      )}
    </div>
  );
}
