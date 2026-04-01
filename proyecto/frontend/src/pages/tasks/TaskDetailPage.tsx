/**
 * TaskDetailPage Component
 * Detailed view of a single task with all information
 */

import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Edit,
  Trash,
  Calendar,
  Clock,
  User,
  Tag,
  AlertCircle
} from 'lucide-react';
import { useTask } from '@/features/tasks/hooks/useTaskQueries';
import { useDeleteTask, useChangeTaskStatus } from '@/features/tasks/hooks/useTaskMutations';
import { TaskForm } from '@/features/tasks/components/TaskForm';
import { StatusBadge } from '@/features/tasks/components/StatusBadge';
import { PriorityBadge } from '@/features/tasks/components/PriorityBadge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { isValidStatusTransition, TaskStatus } from '@/features/tasks/types/task.types';

export function TaskDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [isEditing, setIsEditing] = useState(false);

  const { data: task, isLoading, error } = useTask(id);
  const deleteMutation = useDeleteTask();
  const changeStatusMutation = useChangeTaskStatus();

  const handleDelete = async () => {
    if (!id || !window.confirm('Are you sure you want to delete this task?')) return;

    try {
      await deleteMutation.mutateAsync(id);
      navigate('/tasks');
    } catch (error) {
      console.error('Failed to delete task:', error);
    }
  };

  const handleStatusChange = async (newStatus: TaskStatus) => {
    if (!id || !task) return;

    if (!isValidStatusTransition(task.status, newStatus)) {
      alert(`Cannot change status from ${task.status} to ${newStatus}`);
      return;
    }

    try {
      await changeStatusMutation.mutateAsync({ id, status: newStatus });
    } catch (error) {
      console.error('Failed to change status:', error);
    }
  };

  const handleEditSuccess = () => {
    setIsEditing(false);
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <Skeleton className="h-8 w-64 mb-4" />
        <Card className="p-6">
          <Skeleton className="h-6 w-3/4 mb-4" />
          <Skeleton className="h-4 w-full mb-2" />
          <Skeleton className="h-4 w-full mb-2" />
          <Skeleton className="h-4 w-2/3" />
        </Card>
      </div>
    );
  }

  if (error || !task) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <Card className="p-6 text-center">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold mb-2">Task not found</h2>
          <p className="text-gray-600 mb-4">
            The task you're looking for doesn't exist or has been deleted.
          </p>
          <Link to="/tasks">
            <Button variant="outline">Back to Tasks</Button>
          </Link>
        </Card>
      </div>
    );
  }

  if (isEditing) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <TaskForm
          task={task}
          onSuccess={handleEditSuccess}
          onCancel={() => setIsEditing(false)}
        />
      </div>
    );
  }

  const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'DONE';

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      {/* Header */}
      <div className="mb-6">
        <Link to="/tasks" className="inline-flex items-center text-gray-600 hover:text-gray-900 mb-4">
          <ArrowLeft className="w-4 h-4 mr-1" />
          Back to Tasks
        </Link>

        <div className="flex items-start justify-between">
          <div className="flex-1">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">{task.title}</h1>
            <div className="flex items-center gap-3">
              <StatusBadge status={task.status} size="md" showIcon />
              <PriorityBadge priority={task.priority} size="md" showIcon />
              {isOverdue && (
                <span className="text-red-600 font-medium">Overdue</span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              onClick={() => setIsEditing(true)}
              variant="outline"
              className="gap-2"
            >
              <Edit className="w-4 h-4" />
              Edit
            </Button>
            <Button
              onClick={handleDelete}
              variant="outline"
              className="gap-2 text-red-600 hover:bg-red-50"
              disabled={deleteMutation.isPending}
            >
              <Trash className="w-4 h-4" />
              Delete
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Task Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Description */}
          <Card className="p-6">
            <h2 className="text-lg font-semibold mb-3">Description</h2>
            <p className="text-gray-700 whitespace-pre-wrap">
              {task.description || 'No description provided.'}
            </p>
          </Card>

          {/* Status Change */}
          <Card className="p-6">
            <h2 className="text-lg font-semibold mb-3">Change Status</h2>
            <div className="flex flex-wrap gap-2">
              {Object.values(TaskStatus).map(status => {
                const isValid = isValidStatusTransition(task.status, status);
                const isCurrent = task.status === status;

                return (
                  <Button
                    key={status}
                    onClick={() => handleStatusChange(status)}
                    variant={isCurrent ? 'primary' : 'outline'}
                    size="sm"
                    disabled={!isValid || isCurrent || changeStatusMutation.isPending}
                    className={!isValid && !isCurrent ? 'opacity-50 cursor-not-allowed' : ''}
                  >
                    {status.replace('_', ' ')}
                  </Button>
                );
              })}
            </div>
          </Card>
        </div>

        {/* Right Column - Metadata */}
        <div className="space-y-6">
          <Card className="p-6">
            <h2 className="text-lg font-semibold mb-3">Details</h2>
            <dl className="space-y-3">
              {task.dueDate && (
                <div>
                  <dt className="text-sm text-gray-600 flex items-center gap-1">
                    <Calendar className="w-4 h-4" />
                    Due Date
                  </dt>
                  <dd className={`font-medium ${isOverdue ? 'text-red-600' : 'text-gray-900'}`}>
                    {new Date(task.dueDate).toLocaleString()}
                  </dd>
                </div>
              )}

              {task.estimatedHours && (
                <div>
                  <dt className="text-sm text-gray-600 flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    Estimated Time
                  </dt>
                  <dd className="font-medium text-gray-900">{task.estimatedHours} hours</dd>
                </div>
              )}

              {task.assignedTo && (
                <div>
                  <dt className="text-sm text-gray-600 flex items-center gap-1">
                    <User className="w-4 h-4" />
                    Assigned To
                  </dt>
                  <dd className="font-medium text-gray-900">{task.assignedTo}</dd>
                </div>
              )}

              <div>
                <dt className="text-sm text-gray-600">Created</dt>
                <dd className="font-medium text-gray-900">
                  {new Date(task.createdAt).toLocaleString()}
                </dd>
              </div>

              <div>
                <dt className="text-sm text-gray-600">Last Updated</dt>
                <dd className="font-medium text-gray-900">
                  {new Date(task.updatedAt).toLocaleString()}
                </dd>
              </div>

              {task.completedAt && (
                <div>
                  <dt className="text-sm text-gray-600">Completed</dt>
                  <dd className="font-medium text-gray-900">
                    {new Date(task.completedAt).toLocaleString()}
                  </dd>
                </div>
              )}
            </dl>
          </Card>

          {/* Tags */}
          {task.tags && task.tags.length > 0 && (
            <Card className="p-6">
              <h2 className="text-lg font-semibold mb-3 flex items-center gap-1">
                <Tag className="w-4 h-4" />
                Tags
              </h2>
              <div className="flex flex-wrap gap-2">
                {task.tags.map(tag => (
                  <span
                    key={tag}
                    className="px-2.5 py-1 bg-blue-100 text-blue-800 rounded-full text-sm"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}