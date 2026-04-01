/**
 * ListView Component
 * Displays tasks in a table/list format with sortable columns
 */

import { Badge } from '@/components/ui/Badge';
import { Skeleton } from '@/components/ui/Skeleton';
import { Tag } from 'lucide-react';
import type { ListViewData, ListViewTask } from '../types';

interface ListViewProps {
  data?: ListViewData;
  loading?: boolean;
  error?: string;
  onTaskClick?: (taskId: string) => void;
  onSort?: (field: string) => void;
}

export function ListView({
  data,
  loading = false,
  error,
  onTaskClick,
  onSort,
}: ListViewProps) {
  const formatDate = (dateString: string): string => {
    const [year, month, day] = dateString.split('T')[0].split('-').map(Number);
    const date = new Date(year, month - 1, day);
    const monthName = date.toLocaleDateString('en-US', { month: 'short' });
    const dayFormatted = day.toString().padStart(2, '0');
    return `${monthName} ${dayFormatted}, ${year}`;
  };

  const getStatusColor = (status: string): string => {
    switch (status) {
      case 'TODO':
        return 'bg-blue-100 text-blue-700';
      case 'IN_PROGRESS':
        return 'bg-yellow-100 text-yellow-700';
      case 'DONE':
        return 'bg-green-100 text-green-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  const getPriorityColor = (priority: string): string => {
    switch (priority) {
      case 'URGENT':
        return 'bg-danger-100 text-danger-700';
      case 'HIGH':
        return 'bg-orange-100 text-orange-700';
      case 'MEDIUM':
        return 'bg-yellow-100 text-yellow-700';
      case 'LOW':
        return 'bg-green-100 text-green-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  const renderTaskRow = (task: ListViewTask) => (
    <tr
      key={task.id}
      onClick={() => onTaskClick?.(task.id)}
      className="border-b hover:bg-gray-50 cursor-pointer transition-colors"
    >
      <td className="px-6 py-4">
        <div className="font-medium text-sm">{task.title}</div>
        {task.tags.length > 0 && (
          <div className="flex gap-1 mt-1">
            {task.tags.map((tag) => (
              <Badge key={tag} variant="secondary" className="text-xs">
                <Tag className="w-3 h-3 mr-1" />
                {tag}
              </Badge>
            ))}
          </div>
        )}
      </td>
      <td className="px-6 py-4">
        <Badge variant="secondary" className={`text-xs ${getStatusColor(task.status)}`}>
          {task.status}
        </Badge>
      </td>
      <td className="px-6 py-4">
        <Badge variant="secondary" className={`text-xs ${getPriorityColor(task.priority)}`}>
          {task.priority}
        </Badge>
      </td>
      <td className="px-6 py-4 text-sm text-gray-600">
        {task.dueDate ? formatDate(task.dueDate) : '-'}
      </td>
      <td className="px-6 py-4 text-sm text-gray-600">
        {task.estimatedHours ? `${task.estimatedHours}h` : '-'}
      </td>
      <td className="px-6 py-4 text-sm text-gray-600">
        {task.completedAt ? formatDate(task.completedAt) : '-'}
      </td>
    </tr>
  );

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-32 w-full" />
        <div className="text-center py-4 text-sm text-gray-500">Loading...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <div className="bg-danger-50 border border-danger-200 text-danger-700 px-4 py-3 rounded-lg inline-block">
          {error}
        </div>
      </div>
    );
  }

  if (!data || data.tasks.length === 0) {
    return (
      <div className="text-center py-12 text-gray-500">
        No tasks found. Create your first task to get started.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse bg-white rounded-lg shadow-sm">
        <thead className="bg-gray-50">
          <tr>
            <th
              onClick={() => onSort?.('title')}
              className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
            >
              Title
            </th>
            <th
              onClick={() => onSort?.('status')}
              className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
            >
              Status
            </th>
            <th
              onClick={() => onSort?.('priority')}
              className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
            >
              Priority
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Due Date
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Estimated
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Completed
            </th>
          </tr>
        </thead>
        <tbody>
          {data.tasks.map((task) => renderTaskRow(task))}
        </tbody>
      </table>
    </div>
  );
}
