/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { ReactElement } from 'react';
import { render, RenderOptions } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter } from 'react-router-dom';
import { vi } from 'vitest';
import type { Task, TaskStatus, Priority } from '@/features/tasks/types/task.types';
import type { Project } from '@/features/projects/types';

// Create a custom render function that includes providers
export function renderWithProviders(
  ui: ReactElement,
  options?: Omit<RenderOptions, 'wrapper'> & {
    route?: string;
    queryClient?: QueryClient;
  }
) {
  const { route = '/', queryClient, ...renderOptions } = options || {};

  // Set the initial route
  window.history.pushState({}, 'Test page', route);

  // Create a new QueryClient for each test
  const testQueryClient =
    queryClient ||
    new QueryClient({
      defaultOptions: {
        queries: {
          retry: false,
          gcTime: 0,
          staleTime: 0,
        },
        mutations: {
          retry: false,
        },
      },
    });

  function Wrapper({ children }: { children: React.ReactNode }) {
    return (
      <QueryClientProvider client={testQueryClient}>
        <BrowserRouter>{children}</BrowserRouter>
      </QueryClientProvider>
    );
  }

  return {
    ...render(ui, { wrapper: Wrapper, ...renderOptions }),
    queryClient: testQueryClient,
  };
}

// Mock task data factory
export const createMockTask = (overrides?: Partial<Task>): Task => ({
  id: 'task-1',
  title: 'Test Task',
  description: 'Test Description',
  status: 'TODO' as TaskStatus,
  priority: 'MEDIUM' as Priority,
  tags: [],
  dueDate: null,
  assignedTo: null,
  estimatedHours: null,
  completedAt: null,
  createdAt: '2024-01-15T10:00:00Z',
  updatedAt: '2024-01-15T10:00:00Z',
  userId: 'user-1',
  parentTaskId: null,
  order: 0,
  attachments: [],
  comments: [],
  subtasks: [],
  ...overrides,
} as Task);

// Mock task list response
export const createMockTasksResponse = (tasks?: any[], total?: number) => ({
  tasks: tasks || [
    createMockTask({ id: 'task-1', title: 'Task 1' }),
    createMockTask({ id: 'task-2', title: 'Task 2', status: 'IN_PROGRESS' }),
  ],
  total: total ?? (tasks?.length || 2),
  page: 1,
  limit: 10,
});

// Mock project data factory
export const createMockProject = (overrides?: Partial<Project>): Project => ({
  id: 'project-1',
  userId: 'user-1',
  name: 'Test Project',
  description: 'Test Description',
  color: '#3B82F6',
  icon: 'Folder',
  isArchived: false,
  settings: {
    defaultView: 'list',
    sortOrder: 'createdAt',
    groupBy: 'none',
    showCompletedTasks: true,
    showSubtasks: true,
    theme: 'light',
  },
  createdAt: '2024-01-15T10:00:00Z',
  updatedAt: '2024-01-15T10:00:00Z',
  taskCount: 0,
  completedTaskCount: 0,
  progress: 0,
  ...overrides,
});

// Mock project list response
export const createMockProjectsResponse = (projects?: any[], total?: number) => ({
  items: projects || [
    createMockProject({ id: 'project-1', name: 'Project 1' }),
    createMockProject({ id: 'project-2', name: 'Project 2' }),
  ],
  total: total ?? (projects?.length || 2),
  page: 1,
  limit: 20,
});

// Wait for async operations
export const waitForLoadingToFinish = () =>
  new Promise((resolve) => setTimeout(resolve, 0));

// Mock axios response
export const createAxiosResponse = <T = any>(data: T, status = 200) => ({
  data,
  status,
  statusText: 'OK',
  headers: {},
  config: {} as any,
});

// Mock axios error
export const createAxiosError = (message: string, status = 400, data?: any) => {
  const error = new Error(message) as any;
  error.isAxiosError = true;
  error.response = {
    status,
    statusText: status === 400 ? 'Bad Request' : 'Internal Server Error',
    data: data || { message },
    headers: {},
    config: {} as any,
  };
  return error;
};

// Mock navigation
export const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

// Export all from testing-library for convenience
// eslint-disable-next-line react-refresh/only-export-components
export * from '@testing-library/react';
export { default as userEvent } from '@testing-library/user-event';