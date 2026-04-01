/**
 * ProjectDetailPage Tests
 */

/* eslint-disable @typescript-eslint/no-explicit-any */

import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ProjectDetailPage } from './ProjectDetailPage';
import { useProject } from '@/features/projects/hooks/useProjects';
import { useProjectViews } from '@/features/projects/hooks/useProjectViews';

vi.mock('@/features/projects/hooks/useProjects');
vi.mock('@/features/projects/hooks/useProjectViews');
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useParams: () => ({ id: 'project-1' }),
  };
});

const mockProject = {
  id: 'project-1',
  userId: 'user-1',
  name: 'Test Project',
  description: 'Test Description',
  color: '#3B82F6',
  icon: 'Folder',
  isArchived: false,
  settings: { defaultView: 'kanban' as const },
  createdAt: '2026-03-01',
  updatedAt: '2026-03-01',
  taskCount: 5,
  progress: 60,
};

const mockKanbanView = {
  projectId: 'project-1',
  columns: [
    { status: 'TODO', label: 'To Do', color: '#3B82F6', tasks: [] },
  ],
};

describe('ProjectDetailPage', () => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route path="*" element={children} />
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  );

  beforeEach(() => {
    vi.mocked(useProject).mockReturnValue({
      data: mockProject,
      isLoading: false,
      error: null,
    } as any);

    vi.mocked(useProjectViews).mockReturnValue({
      kanbanView: mockKanbanView,
      listView: undefined,
      calendarView: undefined,
      isLoading: false,
      error: null,
      updatePreferences: { mutate: vi.fn() } as any,
      refetchKanban: vi.fn(),
      refetchList: vi.fn(),
      refetchCalendar: vi.fn(),
    });
  });

  it('should render project name', () => {
    render(<ProjectDetailPage />, { wrapper });

    expect(screen.getByText('Test Project')).toBeInTheDocument();
  });

  it('should render project description', () => {
    render(<ProjectDetailPage />, { wrapper });

    expect(screen.getByText('Test Description')).toBeInTheDocument();
  });

  it('should render view tabs', () => {
    render(<ProjectDetailPage />, { wrapper });

    expect(screen.getByRole('tab', { name: /kanban/i })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /list/i })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /calendar/i })).toBeInTheDocument();
  });

  it('should show loading state', () => {
    vi.mocked(useProject).mockReturnValue({
      data: undefined,
      isLoading: true,
      error: null,
    } as any);

    render(<ProjectDetailPage />, { wrapper });

    expect(screen.getByText(/loading/i)).toBeInTheDocument();
  });

  it('should show error state', () => {
    vi.mocked(useProject).mockReturnValue({
      data: undefined,
      isLoading: false,
      error: new Error('Not found'),
    } as any);

    render(<ProjectDetailPage />, { wrapper });

    expect(screen.getByText(/not found/i)).toBeInTheDocument();
  });

  it('should render kanban view by default', () => {
    render(<ProjectDetailPage />, { wrapper });

    expect(screen.getByText('To Do')).toBeInTheDocument();
  });

  it('should switch to list view when tab clicked', () => {
    vi.mocked(useProjectViews).mockReturnValue({
      kanbanView: mockKanbanView,
      listView: { projectId: 'project-1', tasks: [], total: 0 },
      calendarView: undefined,
      isLoading: false,
      error: null,
      updatePreferences: { mutate: vi.fn() } as any,
      refetchKanban: vi.fn(),
      refetchList: vi.fn(),
      refetchCalendar: vi.fn(),
    });

    render(<ProjectDetailPage />, { wrapper });

    const listTab = screen.getByRole('tab', { name: /list/i });
    fireEvent.click(listTab);

    // List view shows empty state
    expect(screen.getByText(/no tasks found/i)).toBeInTheDocument();
  });

  it('should switch to calendar view when tab clicked', () => {
    vi.mocked(useProjectViews).mockReturnValue({
      kanbanView: mockKanbanView,
      listView: undefined,
      calendarView: { projectId: 'project-1', tasks: [], unscheduledTasks: [] },
      isLoading: false,
      error: null,
      updatePreferences: { mutate: vi.fn() } as any,
      refetchKanban: vi.fn(),
      refetchList: vi.fn(),
      refetchCalendar: vi.fn(),
    });

    render(<ProjectDetailPage />, { wrapper });

    const calendarTab = screen.getByRole('tab', { name: /calendar/i });
    fireEvent.click(calendarTab);

    expect(screen.getByTestId('calendar-header')).toBeInTheDocument();
  });

  it('should render edit project button', () => {
    render(<ProjectDetailPage />, { wrapper });

    expect(screen.getByRole('button', { name: /edit/i })).toBeInTheDocument();
  });

  it('should render back button', () => {
    render(<ProjectDetailPage />, { wrapper });

    expect(screen.getByLabelText(/back/i)).toBeInTheDocument();
  });

  it('should display project progress', () => {
    render(<ProjectDetailPage />, { wrapper });

    expect(screen.getByText(/60%/)).toBeInTheDocument();
  });

  it('should display task count', () => {
    render(<ProjectDetailPage />, { wrapper });

    expect(screen.getByText(/5.*task/i)).toBeInTheDocument();
  });
});
