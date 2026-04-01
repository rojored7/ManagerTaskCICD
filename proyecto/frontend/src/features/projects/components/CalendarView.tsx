/**
 * CalendarView Component
 * Displays tasks in a calendar grid with month navigation
 */

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { CalendarViewData, CalendarTask } from '../types';

interface CalendarViewProps {
  data?: CalendarViewData;
  loading?: boolean;
  error?: string;
  onTaskClick?: (taskId: string) => void;
  onDateClick?: (date: Date) => void;
}

export function CalendarView({
  data,
  loading = false,
  error,
  onTaskClick,
  onDateClick,
}: CalendarViewProps) {
  const [currentDate, setCurrentDate] = useState(new Date());

  const getDaysInMonth = (date: Date): number => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (date: Date): number => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  };

  const getTasksForDate = (day: number): CalendarTask[] => {
    if (!data) return [];
    const dateStr = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return data.tasks.filter((task) => task.dueDate?.startsWith(dateStr));
  };

  const handlePrevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const isToday = (day: number): boolean => {
    const today = new Date();
    return (
      day === today.getDate() &&
      currentDate.getMonth() === today.getMonth() &&
      currentDate.getFullYear() === today.getFullYear()
    );
  };

  const renderCalendarDays = () => {
    const days: React.JSX.Element[] = [];
    const daysInMonth = getDaysInMonth(currentDate);
    const firstDay = getFirstDayOfMonth(currentDate);

    // Empty cells for days before month starts
    for (let i = 0; i < firstDay; i++) {
      days.push(
        <div key={`empty-${i}`} className="border border-gray-200 bg-gray-50 min-h-[100px]" />
      );
    }

    // Days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      const tasksForDay = getTasksForDate(day);
      const isCurrentDay = isToday(day);

      days.push(
        <div
          key={day}
          data-testid={`date-cell-${day}`}
          data-today={isCurrentDay}
          onClick={() => onDateClick?.(new Date(currentDate.getFullYear(), currentDate.getMonth(), day))}
          className={`border border-gray-200 p-2 min-h-[100px] cursor-pointer hover:bg-gray-50 ${
            isCurrentDay ? 'bg-blue-50 border-blue-300' : ''
          }`}
        >
          <div className={`text-sm font-medium mb-1 ${isCurrentDay ? 'text-blue-600' : ''}`}>
            {day}
          </div>
          <div className="space-y-1">
            {tasksForDay.map((task) => (
              <div
                key={task.id}
                onClick={(e) => {
                  e.stopPropagation();
                  onTaskClick?.(task.id);
                }}
                className={`text-xs p-1 rounded truncate cursor-pointer ${
                  task.status === 'DONE'
                    ? 'bg-green-100 text-green-800'
                    : task.priority === 'URGENT'
                    ? 'bg-red-100 text-red-800'
                    : task.priority === 'HIGH'
                    ? 'bg-orange-100 text-orange-800'
                    : 'bg-blue-100 text-blue-800'
                }`}
              >
                {task.title}
              </div>
            ))}
          </div>
        </div>
      );
    }

    return days;
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-96 w-full" />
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

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between" data-testid="calendar-header">
            <Button
              variant="ghost"
              size="icon"
              onClick={handlePrevMonth}
              aria-label="Previous month"
            >
              <ChevronLeft className="h-5 w-5" />
            </Button>
            <CardTitle className="text-xl">
              {currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
            </CardTitle>
            <Button
              variant="ghost"
              size="icon"
              onClick={handleNextMonth}
              aria-label="Next month"
            >
              <ChevronRight className="h-5 w-5" />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-7 gap-px mb-px">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
              <div
                key={day}
                className="text-center text-xs font-semibold text-gray-600 py-2 bg-gray-100"
              >
                {day}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-px bg-gray-300">
            {renderCalendarDays()}
          </div>
        </CardContent>
      </Card>

      {data && data.unscheduledTasks.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Unscheduled Tasks</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {data.unscheduledTasks.map((task) => (
              <div
                key={task.id}
                onClick={() => onTaskClick?.(task.id)}
                className="p-2 border border-gray-200 rounded cursor-pointer hover:bg-gray-50"
              >
                <div className="text-sm font-medium">{task.title}</div>
                <div className="text-xs text-gray-500">
                  {task.priority} - {task.status}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
