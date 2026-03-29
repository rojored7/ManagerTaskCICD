/**
 * TasksPage Component
 * Main page for task management with list view and filters
 */

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { TaskList } from '@/features/tasks/components/TaskList';
import { TaskForm } from '@/features/tasks/components/TaskForm';
import { useTaskStats } from '@/features/tasks/hooks/useTaskQueries';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import type { TaskFilters, Task } from '@/features/tasks/types/task.types';

export function TasksPage() {
  const navigate = useNavigate();
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [filters, setFilters] = useState<TaskFilters>({});

  const { data: stats } = useTaskStats();

  const handleCreateClick = () => {
    setShowCreateForm(true);
  };

  const handleCreateSuccess = (task: Task) => {
    setShowCreateForm(false);
    navigate(`/tasks/${task.id}`);
  };

  const handleCreateCancel = () => {
    setShowCreateForm(false);
  };

  if (showCreateForm) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <TaskForm
          onSuccess={handleCreateSuccess}
          onCancel={handleCreateCancel}
        />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Page Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-3xl font-bold text-gray-900">Tasks</h1>
          <Button onClick={handleCreateClick} className="gap-2">
            <Plus className="w-5 h-5" />
            New Task
          </Button>
        </div>

        {/* Stats Cards */}
        {stats && (
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <Card className="p-4">
              <div className="text-2xl font-bold text-gray-900">{stats.total}</div>
              <div className="text-sm text-gray-600">Total Tasks</div>
            </Card>
            <Card className="p-4">
              <div className="text-2xl font-bold text-yellow-600">{stats.pending}</div>
              <div className="text-sm text-gray-600">Pending</div>
            </Card>
            <Card className="p-4">
              <div className="text-2xl font-bold text-blue-600">{stats.inProgress}</div>
              <div className="text-sm text-gray-600">In Progress</div>
            </Card>
            <Card className="p-4">
              <div className="text-2xl font-bold text-green-600">{stats.completed}</div>
              <div className="text-sm text-gray-600">Completed</div>
            </Card>
            <Card className="p-4">
              <div className="text-2xl font-bold text-red-600">{stats.overdue}</div>
              <div className="text-sm text-gray-600">Overdue</div>
            </Card>
          </div>
        )}
      </div>

      {/* Task List with Filters */}
      <TaskList
        filters={filters}
        onFiltersChange={setFilters}
        showFilters
        showSearch
        onCreateClick={handleCreateClick}
      />
    </div>
  );
}