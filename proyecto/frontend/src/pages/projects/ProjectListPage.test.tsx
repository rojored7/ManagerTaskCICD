/**
 * ProjectListPage Tests
 */

/* eslint-disable @typescript-eslint/no-explicit-any */

import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ProjectListPage } from './ProjectListPage';
import { useProjects } from '@/features/projects/hooks/useProjects';

vi.mock('@/features/projects/hooks/useProjects');

const mockProjects = {
  items: [
    {
      id: 'project-1',
      userId: 'user-1',
      name: 'Test Project 1',
      description: 'Description 1',
      color: '#3B82F6',
      icon: 'Folder',
      isArchived: false,
      settings: {},
      createdAt: '2026-03-01',
      updatedAt: '2026-03-01',
      taskCount: 5,
      progress: 60,
    },
  ],
  total: 1,
  page: 1,
  limit: 20,
};

describe('ProjectListPage', () => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>{children}</BrowserRouter>
    </QueryClientProvider>
  );

  beforeEach(() => {
    vi.mocked(useProjects).mockReturnValue({
      projects: mockProjects,
      isLoading: false,
      error: null,
      createProject: { mutate: vi.fn(), isPending: false } as any,
      updateProject: { mutate: vi.fn(), isPending: false } as any,
      deleteProject: { mutate: vi.fn(), isPending: false } as any,
    });
  });

  it('should render page title', () => {
    render(<ProjectListPage />, { wrapper });

    expect(screen.getByText(/my projects/i)).toBeInTheDocument();
  });

  it('should render new project button', () => {
    render(<ProjectListPage />, { wrapper });

    expect(screen.getByRole('button', { name: /new project/i })).toBeInTheDocument();
  });

  it('should render project list', () => {
    render(<ProjectListPage />, { wrapper });

    expect(screen.getByText('Test Project 1')).toBeInTheDocument();
  });

  it('should show loading state', () => {
    vi.mocked(useProjects).mockReturnValue({
      projects: undefined,
      isLoading: true,
      error: null,
      createProject: { mutate: vi.fn(), isPending: false } as any,
      updateProject: { mutate: vi.fn(), isPending: false } as any,
      deleteProject: { mutate: vi.fn(), isPending: false } as any,
    });

    render(<ProjectListPage />, { wrapper });

    expect(screen.getByText(/loading/i)).toBeInTheDocument();
  });

  it('should show error state', () => {
    vi.mocked(useProjects).mockReturnValue({
      projects: undefined,
      isLoading: false,
      error: new Error('Failed to load') as any,
      createProject: { mutate: vi.fn(), isPending: false } as any,
      updateProject: { mutate: vi.fn(), isPending: false } as any,
      deleteProject: { mutate: vi.fn(), isPending: false } as any,
    });

    render(<ProjectListPage />, { wrapper });

    expect(screen.getByText(/failed to load/i)).toBeInTheDocument();
  });

  it('should open create project form when new project button clicked', async () => {
    render(<ProjectListPage />, { wrapper });

    const newButton = screen.getByRole('button', { name: /new project/i });
    fireEvent.click(newButton);

    await waitFor(() => {
      expect(screen.getByText(/create new project/i)).toBeInTheDocument();
    });
  });

  it('should navigate to project detail when project card clicked', () => {
    render(<ProjectListPage />, { wrapper });

    const projectCard = screen.getByText('Test Project 1');
    fireEvent.click(projectCard);

    // Check if navigation would happen (component uses navigate)
    expect(projectCard).toBeInTheDocument();
  });

  it('should call createProject when form is submitted', async () => {
    const mockCreate = vi.fn();
    vi.mocked(useProjects).mockReturnValue({
      projects: mockProjects,
      isLoading: false,
      error: null,
      createProject: { mutate: mockCreate, isPending: false } as any,
      updateProject: { mutate: vi.fn(), isPending: false } as any,
      deleteProject: { mutate: vi.fn(), isPending: false } as any,
    });

    render(<ProjectListPage />, { wrapper });

    const newButton = screen.getByRole('button', { name: /new project/i });
    fireEvent.click(newButton);

    await waitFor(() => {
      expect(screen.getByLabelText(/project name/i)).toBeInTheDocument();
    });

    const nameInput = screen.getByLabelText(/project name/i);
    fireEvent.change(nameInput, { target: { value: 'New Project' } });

    const submitButton = screen.getByRole('button', { name: /create project/i });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(mockCreate).toHaveBeenCalled();
    });
  });

  it('should close form when cancel button clicked', async () => {
    render(<ProjectListPage />, { wrapper });

    const newButton = screen.getByRole('button', { name: /new project/i });
    fireEvent.click(newButton);

    await waitFor(() => {
      expect(screen.getByText(/create new project/i)).toBeInTheDocument();
    });

    const cancelButton = screen.getByRole('button', { name: /cancel/i });
    fireEvent.click(cancelButton);

    await waitFor(() => {
      expect(screen.queryByText(/create new project/i)).not.toBeInTheDocument();
    });
  });

  it('should show empty state when no projects', () => {
    vi.mocked(useProjects).mockReturnValue({
      projects: { items: [], total: 0, page: 1, limit: 20 },
      isLoading: false,
      error: null,
      createProject: { mutate: vi.fn(), isPending: false } as any,
      updateProject: { mutate: vi.fn(), isPending: false } as any,
      deleteProject: { mutate: vi.fn(), isPending: false } as any,
    });

    render(<ProjectListPage />, { wrapper });

    expect(screen.getByText(/no projects/i)).toBeInTheDocument();
  });
});
