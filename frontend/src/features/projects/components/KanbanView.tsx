/**
 * KanbanView Component
 * Displays tasks in kanban board format with drag-and-drop support
 */

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Skeleton } from '@/components/ui/Skeleton';
import { Calendar, Tag } from 'lucide-react';
import type { KanbanViewData, KanbanColumn, KanbanTask } from '../types';

interface KanbanViewProps {
  data?: KanbanViewData;
  loading?: boolean;
  error?: string;
  onTaskClick?: (taskId: string) => void;
  onStatusChange?: (taskId: string, newStatus: string) => void;
}

export function KanbanView({
  data,
  loading = false,
  error,
  onTaskClick,
  onStatusChange,
}: KanbanViewProps) {
  const [draggedTask, setDraggedTask] = useState<string | null>(null);

  const handleDragStart = (taskId: string) => {
    setDraggedTask(taskId);
  };

  const handleDragEnd = () => {
    setDraggedTask(null);
  };

  const handleDrop = (e: React.DragEvent, status: string) => {
    e.preventDefault();
    if (draggedTask && onStatusChange) {
      onStatusChange(draggedTask, status);
    }
    setDraggedTask(null);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const formatDate = (dateString: string): string => {
    // Handle ISO dates (YYYY-MM-DD) to avoid timezone issues
    const [year, month, day] = dateString.split('-').map(Number);
    const date = new Date(year, month - 1, day); // month is 0-indexed

    const monthName = date.toLocaleDateString('en-US', { month: 'short' });
    const dayFormatted = day.toString().padStart(2, '0');
    return `${monthName} ${dayFormatted}, ${year}`;
  };

  const getPriorityColor = (priority: string): string => {
    switch (priority) {
      case 'URGENT':
        return 'bg-danger-100 text-danger-700 border-danger-300';
      case 'HIGH':
        return 'bg-orange-100 text-orange-700 border-orange-300';
      case 'MEDIUM':
        return 'bg-yellow-100 text-yellow-700 border-yellow-300';
      case 'LOW':
        return 'bg-green-100 text-green-700 border-green-300';
      default:
        return 'bg-gray-100 text-gray-700 border-gray-300';
    }
  };

  const renderTaskCard = (task: KanbanTask) => (
    <div
      key={task.id}
      data-testid={`task-card-${task.id}`}
      draggable
      onDragStart={() => handleDragStart(task.id)}
      onDragEnd={handleDragEnd}
      onClick={() => onTaskClick?.(task.id)}
      className="bg-white border border-gray-200 rounded-lg p-3 mb-2 cursor-pointer hover:shadow-md transition-shadow"
    >
      <h4 className="font-medium text-sm mb-2 line-clamp-2">{task.title}</h4>

      {task.description && (
        <p className="text-xs text-gray-600 mb-2 line-clamp-2">{task.description}</p>
      )}

      <div className="flex flex-wrap gap-1 mb-2">
        <Badge
          variant="secondary"
          className={`text-xs ${getPriorityColor(task.priority)}`}
        >
          {task.priority}
        </Badge>

        {task.tags.map((tag) => (
          <Badge key={tag} variant="secondary" className="text-xs">
            <Tag className="w-3 h-3 mr-1" />
            {tag}
          </Badge>
        ))}
      </div>

      {task.dueDate && (
        <div className="flex items-center gap-1 text-xs text-gray-500">
          <Calendar className="w-3 h-3" />
          <span>{formatDate(task.dueDate)}</span>
        </div>
      )}
    </div>
  );

  const renderColumn = (column: KanbanColumn) => (
    <div
      key={column.status}
      data-testid={`column-${column.status}`}
      data-droppable="true"
      onDrop={(e) => handleDrop(e, column.status)}
      onDragOver={handleDragOver}
      className="flex-1 min-w-[280px] max-w-[400px]"
    >
      <Card className="h-full">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: column.color }}
              />
              <CardTitle className="text-base">{column.label}</CardTitle>
            </div>
            <Badge variant="secondary" className="text-xs">
              {column.tasks.length}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-2">
          {column.tasks.length === 0 ? (
            <div className="text-center py-8 text-sm text-gray-500">
              No tasks
            </div>
          ) : (
            column.tasks.map((task) => renderTaskCard(task))
          )}
        </CardContent>
      </Card>
    </div>
  );

  if (loading) {
    return (
      <div className="flex gap-4 overflow-x-auto pb-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="flex-1 min-w-[280px] max-w-[400px]">
            <Card>
              <CardHeader>
                <Skeleton className="h-6 w-32" />
              </CardHeader>
              <CardContent className="space-y-2">
                <Skeleton className="h-24 w-full" />
                <Skeleton className="h-24 w-full" />
              </CardContent>
            </Card>
          </div>
        ))}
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

  if (!data || data.columns.length === 0) {
    return (
      <div className="text-center py-12 text-gray-500">
        No columns available. Configure your project columns to use kanban view.
      </div>
    );
  }

  return (
    <div className="flex gap-4 overflow-x-auto pb-4">
      {data.columns.map((column) => renderColumn(column))}
    </div>
  );
}
