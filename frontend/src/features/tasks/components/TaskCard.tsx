/**
 * TaskCard Component
 * Displays a task in a card format with key information
 */

import React from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Clock, MessageSquare, Paperclip, ChevronRight, User } from 'lucide-react';
import { Task } from '../types/task.types';
import { StatusBadge } from './StatusBadge';
import { PriorityBadge } from './PriorityBadge';
import { cn } from '@/utils/cn';

interface TaskCardProps {
  task: Task;
  onClick?: () => void;
  selected?: boolean;
  showSubtaskCount?: boolean;
  className?: string;
}

export function TaskCard({
  task,
  onClick,
  selected = false,
  showSubtaskCount = true,
  className,
}: TaskCardProps) {
  const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'DONE';

  // Handle both actual counts and legacy count properties
  type TaskWithCounts = typeof task & {
    attachmentsCount?: number;
    commentsCount?: number;
    subtasksCount?: number;
    completedSubtasksCount?: number;
  };
  const taskWithCounts = task as TaskWithCounts;

  const attachmentsCount = task.attachments?.length || taskWithCounts.attachmentsCount || 0;
  const commentsCount = task.comments?.length || taskWithCounts.commentsCount || 0;
  const subtasksCount = task.subtasks?.length || taskWithCounts.subtasksCount || 0;
  const completedSubtasksCount = task.subtasks?.filter(st => st.status === 'DONE').length || taskWithCounts.completedSubtasksCount || 0;

  const handleClick = (e: React.MouseEvent) => {
    if (onClick) {
      e.preventDefault();
      onClick();
    }
  };

  const cardContent = (
    <>
      <div className="flex items-start justify-between mb-2">
        <div className="flex-1 min-w-0">
          <h3 className="text-lg font-semibold text-gray-900 truncate pr-2">
            {task.title}
          </h3>
          {task.description && (
            <p className="mt-1 text-sm text-gray-600 line-clamp-2">
              {task.description}
            </p>
          )}
        </div>
        <div className="flex flex-col items-end gap-2 ml-4">
          <StatusBadge status={task.status} showIcon />
          <PriorityBadge priority={task.priority} />
        </div>
      </div>

      {/* Tags */}
      {task.tags && task.tags.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-3">
          {task.tags.slice(0, 3).map((tag) => (
            <span
              key={tag}
              className="inline-flex items-center px-2 py-0.5 rounded text-xs bg-gray-100 text-gray-700"
            >
              {tag}
            </span>
          ))}
          {task.tags.length > 3 && (
            <span className="inline-flex items-center px-2 py-0.5 text-xs text-gray-500">
              +{task.tags.length - 3} more
            </span>
          )}
        </div>
      )}

      {/* Metadata */}
      <div className="flex items-center gap-4 text-sm text-gray-500">
        {task.dueDate && (
          <span
            className={cn(
              'flex items-center gap-1',
              isOverdue && 'text-red-600 font-medium'
            )}
          >
            <Calendar className="w-4 h-4" />
            {new Date(task.dueDate).toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
              year: 'numeric'
            })}
          </span>
        )}

        {task.estimatedHours && (
          <span className="flex items-center gap-1">
            <Clock className="w-4 h-4" />
            {task.estimatedHours}h
          </span>
        )}

        {task.assignedTo && (
          <span className="flex items-center gap-1">
            <User className="w-4 h-4" />
            <span className="truncate max-w-[100px]">{task.assignedTo}</span>
          </span>
        )}

        {commentsCount > 0 && (
          <span className="flex items-center gap-1">
            <MessageSquare className="w-4 h-4" />
            {commentsCount}
          </span>
        )}

        {attachmentsCount > 0 && (
          <span className="flex items-center gap-1">
            <Paperclip className="w-4 h-4" />
            {attachmentsCount}
          </span>
        )}

        {showSubtaskCount && subtasksCount > 0 && (
          <span className="flex items-center gap-1 text-blue-600">
            <ChevronRight className="w-4 h-4" />
            {completedSubtasksCount}/{subtasksCount}
          </span>
        )}
      </div>

      {/* Progress indicator for parent tasks */}
      {task.subtasks && task.subtasks.length > 0 && (
        <div className="mt-3">
          <div className="flex justify-between text-xs text-gray-600 mb-1">
            <span>Subtask Progress</span>
            <span>
              {task.subtasks.filter(st => st.status === 'DONE').length}/{task.subtasks.length}
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-blue-600 h-2 rounded-full transition-all"
              style={{
                width: `${(task.subtasks.filter(st => st.status === 'DONE').length / task.subtasks.length) * 100}%`,
              }}
            />
          </div>
        </div>
      )}
    </>
  );

  if (onClick) {
    return (
      <article
        onClick={handleClick}
        className={cn(
          'block p-4 bg-white border rounded-lg shadow-sm hover:shadow-md transition-all cursor-pointer',
          selected && 'border-blue-500 ring-2 ring-blue-200',
          isOverdue && 'border-l-4 border-l-red-500',
          className
        )}
      >
        {cardContent}
      </article>
    );
  }

  // When selected=true but no onClick, still render as article not link
  if (selected) {
    return (
      <article
        className={cn(
          'block p-4 bg-white border rounded-lg shadow-sm hover:shadow-md transition-all',
          'border-blue-500 ring-2 ring-blue-200',
          isOverdue && 'border-l-4 border-l-red-500',
          className
        )}
      >
        {cardContent}
      </article>
    );
  }

  return (
    <Link
      to={`/tasks/${task.id}`}
      className={cn(
        'block p-4 bg-white border rounded-lg shadow-sm hover:shadow-md transition-all',
        isOverdue && 'border-l-4 border-l-red-500',
        className
      )}
    >
      {cardContent}
    </Link>
  );
}