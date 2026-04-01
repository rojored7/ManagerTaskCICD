import { TaskCardDto } from './kanban-view.dto';

export class CalendarDayDto {
  date: number;
  dayOfWeek: number;
  tasks: TaskCardDto[];
  taskCount: number;
  isToday: boolean;
}

export class CalendarWeekDto {
  weekNumber: number;
  startDate: Date;
  endDate: Date;
  days: CalendarDayDto[];
}

export class CalendarViewDto {
  projectId: string;
  projectName: string;
  month: number;
  year: number;
  days: CalendarDayDto[];
  totalTasks: number;
  settings: {
    showWeekends: boolean;
    startDayOfWeek: number;
  };
}
