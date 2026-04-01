/**
 * TaskList Component
 * Displays a list of tasks with pagination and empty states
 */

import React, { useState } from 'react';
import { Plus, Filter, Search, LayoutGrid, List } from 'lucide-react';
import { useTasks } from '../hooks/useTaskQueries';
import { TaskCard } from './TaskCard';
import { TaskFilters } from './TaskFilters';
import { TaskSearch } from './TaskSearch';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import type { TaskFilters as TaskFiltersType } from '../types/task.types';

interface TaskListProps {
  filters?: TaskFiltersType;
  onFiltersChange?: (filters: TaskFiltersType) => void;
  showFilters?: boolean;
  showSearch?: boolean;
  onCreateClick?: () => void;
  className?: string;
}

export function TaskList({
  filters: externalFilters,
  onFiltersChange,
  showFilters = true,
  showSearch = true,
  onCreateClick,
  className = '',
}: TaskListProps) {
  const [internalFilters, setInternalFilters] = useState<TaskFiltersType>({
    page: 1,
    limit: 20,
    sortBy: 'createdAt',
    sortOrder: 'DESC',
    ...externalFilters,
  });

  const [showFilterPanel, setShowFilterPanel] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('list');
  const [selectedTasks, setSelectedTasks] = useState<Set<string>>(new Set());

  const filters = externalFilters || internalFilters;
  const handleFiltersChange = onFiltersChange || setInternalFilters;

  const { data, isLoading, error, isFetching, refetch } = useTasks(filters);

  const handlePageChange = (newPage: number) => {
    handleFiltersChange({ ...filters, page: newPage });
  };

  const handleSortChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const [sortBy, sortOrder] = e.target.value.split('-') as ['createdAt' | 'dueDate' | 'priority' | 'title' | 'status', 'ASC' | 'DESC'];
    handleFiltersChange({ ...filters, sortBy, sortOrder });
  };

  const toggleTaskSelection = (taskId: string) => {
    setSelectedTasks(prev => {
      const newSet = new Set(prev);
      if (newSet.has(taskId)) {
        newSet.delete(taskId);
      } else {
        newSet.add(taskId);
      }
      return newSet;
    });
  };

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600">{error instanceof Error ? error.message.toLowerCase() : 'failed to fetch tasks'}</p>
        <Button
          variant="outline"
          className="mt-4"
          onClick={() => refetch()}
        >
          Retry
        </Button>
      </div>
    );
  }

  return (
    <div className={`flex gap-6 ${className}`}>
      {/* Sidebar with filters */}
      {showFilters && showFilterPanel && (
        <aside className="w-64 flex-shrink-0">
          <div className="sticky top-4">
            <TaskFilters
              filters={filters}
              onChange={handleFiltersChange}
              onClose={() => setShowFilterPanel(false)}
            />
          </div>
        </aside>
      )}

      {/* Main content */}
      <main className="flex-1">
        {/* Header */}
        <div className="mb-6 space-y-4">
          {/* Actions bar */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {showFilters && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowFilterPanel(!showFilterPanel)}
                  className="gap-2"
                >
                  <Filter className="w-4 h-4" />
                  Filters
                  {(filters.status?.length || filters.priority?.length || filters.tags?.length) ? (
                    <span className="bg-blue-100 text-blue-800 px-1.5 py-0.5 rounded-full text-xs">
                      {(filters.status?.length || 0) + (filters.priority?.length || 0) + (filters.tags?.length || 0)}
                    </span>
                  ) : null}
                </Button>
              )}

              {/* View mode toggle */}
              <div className="flex items-center border rounded-md">
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-2 ${viewMode === 'list' ? 'bg-gray-100' : ''}`}
                  title="List view"
                >
                  <List className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-2 ${viewMode === 'grid' ? 'bg-gray-100' : ''}`}
                  title="Grid view"
                >
                  <LayoutGrid className="w-4 h-4" />
                </button>
              </div>

              {/* Sort dropdown */}
              <select
                onChange={handleSortChange}
                value={`${filters.sortBy}-${filters.sortOrder}`}
                className="text-sm border rounded-md px-3 py-1.5"
              >
                <option value="createdAt-DESC">Newest first</option>
                <option value="createdAt-ASC">Oldest first</option>
                <option value="dueDate-ASC">Due date (soonest)</option>
                <option value="dueDate-DESC">Due date (latest)</option>
                <option value="priority-DESC">Priority (highest)</option>
                <option value="priority-ASC">Priority (lowest)</option>
                <option value="title-ASC">Title (A-Z)</option>
                <option value="title-DESC">Title (Z-A)</option>
              </select>
            </div>

            <div className="flex items-center gap-2">
              {selectedTasks.size > 0 && (
                <span className="text-sm text-gray-600">
                  {selectedTasks.size} selected
                </span>
              )}

              {onCreateClick && (
                <Button onClick={onCreateClick} className="gap-2">
                  <Plus className="w-4 h-4" />
                  New Task
                </Button>
              )}
            </div>
          </div>

          {/* Search bar */}
          {showSearch && (
            <div className="max-w-md">
              <TaskSearch
                onSearch={(search) => handleFiltersChange({ ...filters, search, page: 1 })}
                initialValue={filters.search}
              />
            </div>
          )}
        </div>

        {/* Task list/grid */}
        {isLoading ? (
          <>
            <div className="text-center py-4 text-gray-500">Loading tasks...</div>
            <div className="space-y-4">
              {[...Array(5)].map((_, i) => (
                <Skeleton key={i} className="h-32" data-testid="task-skeleton" />
              ))}
            </div>
          </>
        ) : data?.tasks.length === 0 ? (
          <div className="text-center py-12 bg-gray-50 rounded-lg">
            <Search className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No tasks found</h3>
            <p className="text-gray-600 mb-6">
              {filters.search
                ? `No tasks match your search "${filters.search}"`
                : 'Get started by creating your first task'}
            </p>
            {onCreateClick && !filters.search && (
              <Button onClick={onCreateClick} className="gap-2">
                <Plus className="w-4 h-4" />
                Create Task
              </Button>
            )}
          </div>
        ) : (
          <>
            <div
              className={
                viewMode === 'grid'
                  ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'
                  : 'space-y-4'
              }
            >
              {data?.tasks.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  selected={selectedTasks.has(task.id)}
                  onClick={selectedTasks.size > 0 ? () => toggleTaskSelection(task.id) : undefined}
                />
              ))}
            </div>

            {/* Loading indicator for background refetch */}
            {isFetching && !isLoading && (
              <div className="text-center py-2 text-sm text-gray-500">
                Updating...
              </div>
            )}

            {/* Pagination */}
            {data && data.totalPages > 1 && (
              <div className="mt-8 flex items-center justify-between">
                <div className="text-sm text-gray-700">
                  Showing {((filters.page! - 1) * filters.limit!) + 1} to{' '}
                  {Math.min(filters.page! * filters.limit!, data.total)} of {data.total} tasks
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handlePageChange(Math.max(1, filters.page! - 1))}
                    disabled={filters.page === 1}
                  >
                    Previous
                  </Button>

                  <div className="flex items-center gap-1">
                    {[...Array(Math.min(5, data.totalPages))].map((_, i) => {
                      const page = i + 1;
                      if (
                        page === 1 ||
                        page === data.totalPages ||
                        Math.abs(page - filters.page!) <= 1
                      ) {
                        return (
                          <button
                            key={page}
                            onClick={() => handlePageChange(page)}
                            className={`px-3 py-1 text-sm rounded ${
                              page === filters.page
                                ? 'bg-blue-600 text-white'
                                : 'bg-white text-gray-700 hover:bg-gray-100'
                            }`}
                          >
                            {page}
                          </button>
                        );
                      } else if (
                        page === filters.page! - 2 ||
                        page === filters.page! + 2
                      ) {
                        return <span key={page}>...</span>;
                      }
                      return null;
                    })}
                  </div>

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handlePageChange(Math.min(data.totalPages, filters.page! + 1))}
                    disabled={filters.page === data.totalPages}
                  >
                    Next
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}