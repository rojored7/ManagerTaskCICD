/**
 * TaskFilters Component
 * Sidebar with task filtering options
 */

import { useState } from 'react';
import { X, Filter, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Checkbox } from '@/components/ui/Checkbox';
import { Input } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';
import { TaskStatus, Priority, TaskFilters as TaskFiltersType } from '../types/task.types';

interface TaskFiltersProps {
  filters: TaskFiltersType;
  onChange: (filters: TaskFiltersType) => void;
  onClose?: () => void;
  className?: string;
}

export function TaskFilters({
  filters,
  onChange,
  onClose,
  className = '',
}: TaskFiltersProps) {
  const [localFilters, setLocalFilters] = useState<TaskFiltersType>(filters);

  const handleStatusChange = (status: TaskStatus, checked: boolean) => {
    const newStatuses = checked
      ? [...(localFilters.status || []), status]
      : (localFilters.status || []).filter(s => s !== status);

    setLocalFilters({ ...localFilters, status: newStatuses });
  };

  const handlePriorityChange = (priority: Priority, checked: boolean) => {
    const newPriorities = checked
      ? [...(localFilters.priority || []), priority]
      : (localFilters.priority || []).filter(p => p !== priority);

    setLocalFilters({ ...localFilters, priority: newPriorities });
  };

  const handleApply = () => {
    onChange({ ...localFilters, page: 1 }); // Reset to page 1 when filters change
  };

  const handleClear = () => {
    const clearedFilters: TaskFiltersType = {
      page: filters.page,
      limit: filters.limit,
      sortBy: filters.sortBy,
      sortOrder: filters.sortOrder,
    };
    setLocalFilters(clearedFilters);
    onChange(clearedFilters);
  };

  const hasActiveFilters = !!(
    localFilters.status?.length ||
    localFilters.priority?.length ||
    localFilters.tags?.length ||
    localFilters.dueDateFrom ||
    localFilters.dueDateTo ||
    localFilters.assignedTo
  );

  return (
    <Card className={`p-4 ${className}`}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold flex items-center gap-2">
          <Filter className="w-5 h-5" />
          Filters
        </h3>
        {onClose && (
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
            aria-label="Close filters"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      <div className="space-y-6">
        {/* Status Filter */}
        <div>
          <h4 className="text-sm font-medium text-gray-700 mb-2">Status</h4>
          <div className="space-y-2">
            {Object.values(TaskStatus).map(status => (
              <label key={status} className="flex items-center">
                <Checkbox
                  checked={(localFilters.status || []).includes(status)}
                  onChange={(e) => handleStatusChange(status, e.target.checked)}
                  aria-label={status}
                />
                <span className="ml-2 text-sm text-gray-700">
                  {status}
                </span>
              </label>
            ))}
          </div>
        </div>

        {/* Priority Filter */}
        <div>
          <h4 className="text-sm font-medium text-gray-700 mb-2">Priority</h4>
          <div className="space-y-2">
            {Object.values(Priority).map(priority => (
              <label key={priority} className="flex items-center">
                <Checkbox
                  checked={(localFilters.priority || []).includes(priority)}
                  onChange={(e) => handlePriorityChange(priority, e.target.checked)}
                  aria-label={priority}
                />
                <span className="ml-2 text-sm text-gray-700">
                  {priority}
                </span>
              </label>
            ))}
          </div>
        </div>

        {/* Date Range Filter */}
        <div>
          <h4 className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-1">
            <Calendar className="w-4 h-4" />
            Due Date Range
          </h4>
          <div className="space-y-2">
            <Input
              type="date"
              value={localFilters.dueDateFrom || ''}
              onChange={(e) => setLocalFilters({ ...localFilters, dueDateFrom: e.target.value })}
              placeholder="From date"
              aria-label="From date"
            />
            <Input
              type="date"
              value={localFilters.dueDateTo || ''}
              onChange={(e) => setLocalFilters({ ...localFilters, dueDateTo: e.target.value })}
              placeholder="To date"
              aria-label="To date"
            />
          </div>
        </div>

        {/* Tags Filter */}
        <div>
          <h4 className="text-sm font-medium text-gray-700 mb-2">Tags</h4>
          <Input
            type="text"
            value={(localFilters.tags || []).join(', ')}
            onChange={(e) => {
              const tags = e.target.value
                .split(',')
                .map(t => t.trim())
                .filter(t => t);
              setLocalFilters({ ...localFilters, tags });
            }}
            placeholder="Enter tags separated by commas"
          />
        </div>

        {/* Assigned To Filter */}
        <div>
          <h4 className="text-sm font-medium text-gray-700 mb-2">Assigned To</h4>
          <Input
            type="text"
            value={localFilters.assignedTo || ''}
            onChange={(e) => setLocalFilters({ ...localFilters, assignedTo: e.target.value })}
            placeholder="User ID or email"
          />
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2 pt-4 border-t">
          <Button
            onClick={handleApply}
            className="flex-1"
            disabled={JSON.stringify(localFilters) === JSON.stringify(filters)}
          >
            Apply Filters
          </Button>
          <Button
            onClick={handleClear}
            variant="outline"
            disabled={!hasActiveFilters}
          >
            Clear
          </Button>
        </div>
      </div>
    </Card>
  );
}