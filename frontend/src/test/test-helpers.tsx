/**
 * Test Helpers and Mock Providers
 * Centralized test utilities for consistent testing
 */

/* eslint-disable react-refresh/only-export-components */

import React from 'react';
import { render, RenderOptions } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';

// Create a query client for tests
export function createTestQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        staleTime: 0,
        gcTime: 0,
      },
      mutations: {
        retry: false,
      },
    },
  });
}

// Mock Auth Context Provider
export const MockAuthProvider: React.FC<{ children: React.ReactNode; value?: unknown }> = ({
  children
}) => {
  return <div data-testid="auth-provider">{children}</div>;
};

// All Providers wrapper
interface AllProvidersProps {
  children: React.ReactNode;
  initialEntries?: string[];
  authValue?: unknown;
}

export const AllProviders: React.FC<AllProvidersProps> = ({
  children,
  initialEntries = ['/'],
  authValue
}) => {
  const queryClient = createTestQueryClient();

  return (
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={initialEntries}>
        <MockAuthProvider value={authValue}>
          {children}
        </MockAuthProvider>
      </MemoryRouter>
    </QueryClientProvider>
  );
};

// Custom render function
export function renderWithProviders(
  ui: React.ReactElement,
  {
    initialEntries = ['/'],
    authValue,
    ...renderOptions
  }: RenderOptions & { initialEntries?: string[]; authValue?: unknown } = {}
) {
  return render(ui, {
    wrapper: ({ children }) => (
      <AllProviders initialEntries={initialEntries} authValue={authValue}>
        {children}
      </AllProviders>
    ),
    ...renderOptions,
  });
}

// Mock task data factory
export function createMockTask(overrides = {}) {
  return {
    id: '1',
    title: 'Test Task',
    description: 'Test Description',
    status: 'TODO',
    priority: 'MEDIUM',
    dueDate: '2024-12-31',
    tags: [],
    assignedTo: null,
    estimatedHours: null,
    completedAt: null,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
    userId: 'user-1',
    ...overrides,
  };
}

// Mock user data factory
export function createMockUser(overrides = {}) {
  return {
    id: '1',
    email: 'test@example.com',
    name: 'Test User',
    role: 'USER',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
    ...overrides,
  };
}

// Mock API response factory
export function createMockApiResponse<T>(data: T, overrides = {}) {
  return {
    data,
    status: 200,
    message: 'Success',
    ...overrides,
  };
}

// Wait for async updates
export async function waitForAsync() {
  return new Promise(resolve => setTimeout(resolve, 0));
}

// Export everything from testing library for convenience
export * from '@testing-library/react';
export { default as userEvent } from '@testing-library/user-event';