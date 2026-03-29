/**
 * Task Validation Schemas
 * Zod schemas for form validation and data validation
 */

import { z } from 'zod';
import { Priority, TaskStatus } from '../types/task.types';

// Helper for optional string fields
const optionalString = z
  .string()
  .optional()
  .nullable()
  .transform(val => (val === '' ? null : val));

// Task form schema for create/edit
export const taskFormSchema = z.object({
  title: z
    .string()
    .min(1, 'Title is required')
    .max(200, 'Title must be less than 200 characters')
    .trim(),

  description: z
    .string()
    .max(4000, 'Description must be less than 4000 characters')
    .optional()
    .nullable()
    .transform(val => (val === '' ? null : val)),

  priority: z
    .nativeEnum(Priority)
    .optional()
    .default(Priority.MEDIUM),

  dueDate: z
    .string()
    .optional()
    .nullable()
    .transform(val => (val === '' ? null : val))
    .refine(
      val => {
        if (!val) return true;
        const date = new Date(val);
        return !isNaN(date.getTime());
      },
      { message: 'Invalid date format' }
    ),

  tags: z
    .array(z.string().min(1).max(30, 'Tag must be less than 30 characters'))
    .max(10, 'Maximum 10 tags allowed')
    .optional()
    .default([]),

  parentTaskId: z
    .string()
    .uuid('Invalid parent task ID')
    .optional()
    .nullable()
    .transform(val => (val === '' ? null : val)),

  assignedTo: z
    .string()
    .optional()
    .nullable()
    .transform(val => (val === '' ? null : val)),

  estimatedHours: z
    .number()
    .min(0.5, 'Minimum estimated time is 0.5 hours')
    .max(999, 'Maximum estimated time is 999 hours')
    .optional()
    .nullable(),
});

// Type for the form data
export type TaskFormData = z.infer<typeof taskFormSchema>;

// Schema for status change
export const changeStatusSchema = z.object({
  status: z.nativeEnum(TaskStatus),
});

// Schema for comment creation
export const commentFormSchema = z.object({
  content: z
    .string()
    .min(1, 'Comment cannot be empty')
    .max(2000, 'Comment must be less than 2000 characters')
    .trim(),

  mentions: z.array(z.string()).optional().default([]),
});

export type CommentFormData = z.infer<typeof commentFormSchema>;

// Schema for file upload
export const fileUploadSchema = z.object({
  file: z
    .instanceof(File, { message: 'Please select a file' })
    .refine(
      file => file.size <= 10 * 1024 * 1024,
      'File size must be less than 10MB'
    )
    .refine(
      file => {
        const allowedTypes = [
          'image/jpeg',
          'image/png',
          'image/gif',
          'image/webp',
          'application/pdf',
          'application/msword',
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
          'application/vnd.ms-excel',
          'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          'text/plain',
          'text/csv',
        ];
        return allowedTypes.includes(file.type);
      },
      'File type not allowed. Please upload an image, PDF, or document file.'
    ),
});

// Schema for task filters
export const taskFiltersSchema = z.object({
  status: z.array(z.nativeEnum(TaskStatus)).optional(),
  priority: z.array(z.nativeEnum(Priority)).optional(),
  dueDateFrom: optionalString,
  dueDateTo: optionalString,
  tags: z.array(z.string()).optional(),
  assignedTo: optionalString,
  parentTaskId: optionalString,
  sortBy: z
    .enum(['createdAt', 'dueDate', 'priority', 'title', 'status'])
    .optional()
    .default('createdAt'),
  sortOrder: z.enum(['ASC', 'DESC']).optional().default('DESC'),
  page: z.number().int().min(1).optional().default(1),
  limit: z.number().int().min(1).max(100).optional().default(20),
  search: optionalString,
});

export type TaskFiltersData = z.infer<typeof taskFiltersSchema>;

// Schema for batch operations
export const batchOperationSchema = z.object({
  taskIds: z
    .array(z.string().uuid())
    .min(1, 'Please select at least one task')
    .max(100, 'Maximum 100 tasks can be selected'),

  operation: z.enum(['update', 'delete', 'changeStatus']),

  updates: z
    .object({
      status: z.nativeEnum(TaskStatus).optional(),
      priority: z.nativeEnum(Priority).optional(),
      assignedTo: optionalString,
      tags: z.array(z.string()).optional(),
    })
    .optional(),
});

export type BatchOperationData = z.infer<typeof batchOperationSchema>;

// Helper function to validate form data
export const validateTaskForm = (data: unknown): TaskFormData | null => {
  try {
    return taskFormSchema.parse(data);
  } catch (error) {
    if (error instanceof z.ZodError) {
      console.error('Validation errors:', error.issues);
    }
    return null;
  }
};

// Helper to get validation errors
export const getValidationErrors = (error: unknown): Record<string, string> => {
  if (error instanceof z.ZodError) {
    return error.issues.reduce((acc: Record<string, string>, curr) => {
      const path = curr.path.join('.');
      acc[path] = curr.message;
      return acc;
    }, {});
  }
  return {};
};