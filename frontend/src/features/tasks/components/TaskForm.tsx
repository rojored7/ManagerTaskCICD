/**
 * TaskForm Component
 * Form for creating and editing tasks with validation
 */

import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigate } from 'react-router-dom';
import { Calendar, Clock, Tag, User, Hash } from 'lucide-react';
import { taskFormSchema, type TaskFormData } from '../schemas/taskSchema';
import { useCreateTask, useUpdateTask } from '../hooks/useTaskMutations';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';
import type { Task, Priority } from '../types/task.types';

interface TaskFormProps {
  task?: Task; // If provided, it's edit mode
  onSuccess?: (task: Task) => void;
  onCancel?: () => void;
  isModal?: boolean;
}

export function TaskForm({ task, onSuccess, onCancel, isModal = false }: TaskFormProps) {
  const navigate = useNavigate();
  const isEditMode = !!task;
  const [tags, setTags] = useState<string[]>(task?.tags || []);
  const [tagInput, setTagInput] = useState('');

  const createMutation = useCreateTask();
  const updateMutation = useUpdateTask();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setValue,
  } = useForm<TaskFormData>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(taskFormSchema) as any,
    defaultValues: task
      ? {
          title: task.title,
          description: task.description || '',
          priority: task.priority,
          dueDate: task.dueDate ? new Date(task.dueDate).toISOString().slice(0, 16) : '',
          tags: task.tags,
          parentTaskId: task.parentTaskId || '',
          assignedTo: task.assignedTo || '',
          estimatedHours: task.estimatedHours || undefined,
        }
      : {
          priority: 'MEDIUM' as Priority,
          tags: [],
        },
  });

  useEffect(() => {
    setValue('tags', tags);
  }, [tags, setValue]);

  const onSubmit = async (data: TaskFormData) => {
    try {
      const formData = {
        ...data,
        description: data.description || undefined,
        tags,
        dueDate: data.dueDate ? new Date(data.dueDate).toISOString() : undefined,
        parentTaskId: data.parentTaskId || undefined,
        assignedTo: data.assignedTo || undefined,
        estimatedHours: data.estimatedHours || undefined,
      };

      let result: Task;
      if (isEditMode) {
        result = await updateMutation.mutateAsync({ id: task.id, data: formData });
      } else {
        result = await createMutation.mutateAsync(formData);
      }

      if (onSuccess) {
        onSuccess(result);
      } else if (!isModal) {
        navigate(`/tasks/${result.id}`);
      }
    } catch (error) {
      console.error('Failed to save task:', error);
    }
  };

  const handleAddTag = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && tagInput.trim()) {
      e.preventDefault();
      if (!tags.includes(tagInput.trim()) && tags.length < 10) {
        setTags([...tags, tagInput.trim()]);
        setTagInput('');
      }
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter(tag => tag !== tagToRemove));
  };

  const formContent = (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Title */}
      <div>
        <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">
          Title <span className="text-red-500">*</span>
        </label>
        <Input
          id="title"
          {...register('title')}
          placeholder="Enter task title"
          className={errors.title ? 'border-red-500' : ''}
          autoFocus
        />
        {errors.title && (
          <p className="mt-1 text-sm text-red-600">{errors.title.message}</p>
        )}
      </div>

      {/* Description */}
      <div>
        <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
          Description
        </label>
        <textarea
          id="description"
          {...register('description')}
          rows={4}
          placeholder="Describe the task in detail..."
          className={`w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 ${
            errors.description ? 'border-red-500' : ''
          }`}
        />
        {errors.description && (
          <p className="mt-1 text-sm text-red-600">{errors.description.message}</p>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Priority */}
        <div>
          <label htmlFor="priority" className="block text-sm font-medium text-gray-700 mb-1">
            <Hash className="inline-block w-4 h-4 mr-1" />
            Priority
          </label>
          <select
            id="priority"
            {...register('priority')}
            className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
          >
            <option value="URGENT">Urgent</option>
            <option value="HIGH">High</option>
            <option value="MEDIUM">Medium</option>
            <option value="LOW">Low</option>
            <option value="LOW">None</option>
          </select>
        </div>

        {/* Due Date */}
        <div>
          <label htmlFor="dueDate" className="block text-sm font-medium text-gray-700 mb-1">
            <Calendar className="inline-block w-4 h-4 mr-1" />
            Due Date
          </label>
          <Input
            id="dueDate"
            type="datetime-local"
            {...register('dueDate')}
            className={errors.dueDate ? 'border-red-500' : ''}
          />
          {errors.dueDate && (
            <p className="mt-1 text-sm text-red-600">{errors.dueDate.message}</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Assigned To */}
        <div>
          <label htmlFor="assignedTo" className="block text-sm font-medium text-gray-700 mb-1">
            <User className="inline-block w-4 h-4 mr-1" />
            Assigned To
          </label>
          <Input
            id="assignedTo"
            {...register('assignedTo')}
            placeholder="User ID or email"
          />
        </div>

        {/* Estimated Hours */}
        <div>
          <label htmlFor="estimatedHours" className="block text-sm font-medium text-gray-700 mb-1">
            <Clock className="inline-block w-4 h-4 mr-1" />
            Estimated Hours
          </label>
          <Input
            id="estimatedHours"
            type="number"
            step="0.5"
            {...register('estimatedHours', { valueAsNumber: true })}
            placeholder="0.5"
          />
          {errors.estimatedHours && (
            <p className="mt-1 text-sm text-red-600">{errors.estimatedHours.message}</p>
          )}
        </div>
      </div>

      {/* Tags */}
      <div>
        <label htmlFor="tags" className="block text-sm font-medium text-gray-700 mb-1">
          <Tag className="inline-block w-4 h-4 mr-1" />
          Tags
        </label>
        <div className="flex flex-wrap gap-2 mb-2">
          {tags.map((tag) => (
            <span
              key={tag}
              className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800"
            >
              {tag}
              <button
                type="button"
                onClick={() => handleRemoveTag(tag)}
                className="ml-1 text-blue-600 hover:text-blue-800"
              >
                ×
              </button>
            </span>
          ))}
        </div>
        <Input
          id="tags"
          value={tagInput}
          onChange={(e) => setTagInput(e.target.value)}
          onKeyDown={handleAddTag}
          placeholder="Type a tag and press Enter"
          disabled={tags.length >= 10}
        />
        {tags.length >= 10 && (
          <p className="mt-1 text-sm text-gray-500">Maximum 10 tags allowed</p>
        )}
      </div>

      {/* Parent Task ID (for subtasks) */}
      {!isEditMode && (
        <div>
          <label htmlFor="parentTaskId" className="block text-sm font-medium text-gray-700 mb-1">
            Parent Task ID (optional)
          </label>
          <Input
            id="parentTaskId"
            {...register('parentTaskId')}
            placeholder="UUID of parent task"
          />
          {errors.parentTaskId && (
            <p className="mt-1 text-sm text-red-600">{errors.parentTaskId.message}</p>
          )}
        </div>
      )}

      {/* Form Actions */}
      <div className="flex justify-end gap-3 pt-4">
        {onCancel && (
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
        )}
        <Button
          type="submit"
          disabled={isSubmitting || createMutation.isPending || updateMutation.isPending}
        >
          {isSubmitting || createMutation.isPending || updateMutation.isPending
            ? 'Saving...'
            : isEditMode
            ? 'Update Task'
            : 'Create Task'}
        </Button>
      </div>
    </form>
  );

  if (isModal) {
    return formContent;
  }

  return (
    <Card className="max-w-4xl mx-auto">
      <div className="p-6">
        <h2 className="text-2xl font-bold mb-6">
          {isEditMode ? 'Edit Task' : 'Create New Task'}
        </h2>
        {formContent}
      </div>
    </Card>
  );
}