import {
  Injectable,
  Inject,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import type { IProjectRepository } from '../../domain/repositories/project.repository.interface';
import type { ITaskRepository } from '../../../task/domain/repositories/task.repository.interface';
import { ProjectSettings } from '../../domain/value-objects/project-settings.vo';
import { Task, TaskStatus } from '../../../task/domain/entities/task.entity';
import {
  KanbanViewDto,
  ListViewDto,
  CalendarViewDto,
  KanbanColumnDto,
  KanbanCardDto,
  ListGroupDto,
  ListItemDto,
  CalendarEventDto,
  TaskSortOrder,
  TaskGrouping,
  ViewPreferencesDto,
} from '../dto/project-view.dto';

@Injectable()
export class ProjectViewService {
  constructor(
    @Inject('IProjectRepository')
    private readonly projectRepository: IProjectRepository,
    @Inject('ITaskRepository')
    private readonly taskRepository: ITaskRepository,
  ) {}

  async getKanbanView(
    projectId: string,
    userId: string,
  ): Promise<KanbanViewDto> {
    const project = await this.validateProjectAccess(projectId, userId);
    const tasks = await this.getProjectTasks(
      userId,
      projectId,
      project.settings,
    );

    const columns: KanbanColumnDto[] = [
      { id: 'TODO', name: 'To Do', cards: [] },
      { id: 'IN_PROGRESS', name: 'In Progress', cards: [] },
      { id: 'DONE', name: 'Done', cards: [] },
      { id: 'ARCHIVED', name: 'Archived', cards: [] },
    ];

    // Organize tasks into columns
    for (const task of tasks) {
      const card: KanbanCardDto = {
        id: task.id,
        title: task.title,
        description: task.description ?? undefined,
        priority: task.priority,
        dueDate: task.dueDate ?? undefined,
        tags: task.tags || [],
        assigneeId: task.assignedTo ?? undefined,
        order: (task as any).order || 0,
      };

      switch (task.status) {
        case TaskStatus.TODO:
          columns[0].cards.push(card);
          break;
        case TaskStatus.IN_PROGRESS:
          columns[1].cards.push(card);
          break;
        case TaskStatus.DONE:
          columns[2].cards.push(card);
          break;
        case TaskStatus.ARCHIVED:
          columns[3].cards.push(card);
          break;
      }
    }

    // Sort cards within columns by order
    columns.forEach((column) => {
      column.cards.sort((a, b) => (a.order || 0) - (b.order || 0));
    });

    return {
      viewType: 'kanban',
      columns,
      settings: {
        showEmptyColumns: true,
        columnWidth: 300,
      },
    };
  }

  async getListView(projectId: string, userId: string): Promise<ListViewDto> {
    const project = await this.validateProjectAccess(projectId, userId);
    const tasks = await this.getProjectTasks(
      userId,
      projectId,
      project.settings,
    );

    const grouping = project.settings?.taskGrouping || 'none';
    const groups = this.groupTasks(tasks, grouping);

    // Sort tasks within groups
    const sortOrder = project.settings?.sortOrder || 'createdAt';
    groups.forEach((group) => {
      group.items = this.sortTasks(group.items, sortOrder);
    });

    return {
      viewType: 'list',
      groups,
      settings: {
        groupBy: grouping as TaskGrouping,
        sortOrder: sortOrder as TaskSortOrder,
        showSubtasks: true,
        compactMode: false,
      },
    };
  }

  async getCalendarView(
    projectId: string,
    userId: string,
  ): Promise<CalendarViewDto> {
    const project = await this.validateProjectAccess(projectId, userId);
    const tasks = await this.getProjectTasks(
      userId,
      projectId,
      project.settings,
    );

    const events: CalendarEventDto[] = [];
    const unscheduledTasks: ListItemDto[] = [];

    for (const task of tasks) {
      if (task.dueDate) {
        events.push({
          id: task.id,
          title: task.title,
          start: (task as any).startDate || task.dueDate,
          end: task.dueDate,
          color: this.getTaskColor(task),
          allDay: true,
        });
      } else {
        unscheduledTasks.push({
          id: task.id,
          title: task.title,
          status: task.status,
          priority: task.priority,
          completed: task.status === TaskStatus.DONE,
          dueDate: undefined,
          tags: task.tags || [],
        });
      }
    }

    const now = new Date();
    return {
      viewType: 'calendar',
      currentMonth: now.getMonth() + 1,
      currentYear: now.getFullYear(),
      events,
      unscheduledTasks,
      settings: {
        weekStartsOn: 'monday',
        showWeekends: true,
        showWeekNumbers: false,
      },
    };
  }

  async updateViewPreferences(
    projectId: string,
    userId: string,
    preferences: ViewPreferencesDto,
  ): Promise<void> {
    const project = await this.validateProjectAccess(projectId, userId);

    // Validate view type if provided
    if (preferences.viewType) {
      const validViewTypes = ['kanban', 'list', 'calendar'];
      if (!validViewTypes.includes(preferences.viewType)) {
        throw new BadRequestException('Invalid view type');
      }
    }

    // Validate grouping option if provided
    if (preferences.groupBy) {
      const validGroupings = ['status', 'priority', 'dueDate', 'assignee'];
      if (!validGroupings.includes(preferences.groupBy)) {
        throw new BadRequestException('Invalid grouping option');
      }
    }

    // Update project settings - preserve existing values
    // Map DTO TaskGrouping to domain GroupingType (domain doesn't support 'assignee' or 'none')
    let domainGrouping: 'status' | 'priority' | 'dueDate' | null =
      project.settings?.taskGrouping || 'status';
    if (preferences.groupBy) {
      if (
        preferences.groupBy === 'status' ||
        preferences.groupBy === 'priority' ||
        preferences.groupBy === 'dueDate'
      ) {
        domainGrouping = preferences.groupBy;
      } else if (
        preferences.groupBy === 'assignee' ||
        preferences.groupBy === 'none'
      ) {
        // Domain doesn't support 'assignee' or 'none', use null
        domainGrouping = null;
      }
    }

    const newSettings = ProjectSettings.create({
      defaultView:
        (preferences.viewType as 'list' | 'kanban' | 'calendar') ||
        project.settings?.defaultView ||
        'list',
      sortOrder:
        preferences.sortOrder || project.settings?.sortOrder || 'createdAt',
      taskGrouping: domainGrouping,
      showCompletedTasks:
        preferences.showCompletedTasks !== undefined
          ? preferences.showCompletedTasks
          : (project.settings?.showCompletedTasks ?? true),
    });

    project.updateSettings(newSettings);
    await this.projectRepository.save(project);
  }

  // Private helper methods

  private async validateProjectAccess(projectId: string, userId: string) {
    const project = await this.projectRepository.findById(projectId);

    if (!project) {
      throw new NotFoundException('Project not found');
    }

    if (project.userId !== userId) {
      throw new ForbiddenException(
        'You do not have permission to access this project',
      );
    }

    return project;
  }

  private async getProjectTasks(
    userId: string,
    projectId: string,
    settings?: ProjectSettings,
  ): Promise<Task[]> {
    const allTasks = await this.taskRepository.findByUserId(userId);
    let projectTasks = allTasks.filter((task) => task.projectId === projectId);

    // Filter completed tasks if setting is false
    if (settings?.showCompletedTasks === false) {
      projectTasks = projectTasks.filter(
        (task) =>
          task.status !== TaskStatus.DONE &&
          task.status !== TaskStatus.ARCHIVED,
      );
    }

    return projectTasks;
  }

  private groupTasks(tasks: Task[], grouping: string): ListGroupDto[] {
    if (grouping === 'none') {
      return tasks.length > 0
        ? [
            {
              id: 'all',
              name: 'All Tasks',
              items: tasks.map((task) => this.taskToListItem(task)),
            },
          ]
        : [];
    }

    const groups = new Map<string, ListItemDto[]>();

    for (const task of tasks) {
      let groupKey: string;

      switch (grouping) {
        case 'status':
          groupKey = task.status;
          break;
        case 'priority':
          groupKey = task.priority;
          break;
        case 'dueDate':
          if (task.dueDate) {
            const date = new Date(task.dueDate);
            groupKey = date.toISOString().split('T')[0];
          } else {
            groupKey = 'no-due-date';
          }
          break;
        case 'assignee':
          groupKey = task.assignedTo || 'unassigned';
          break;
        default:
          groupKey = 'all';
      }

      if (!groups.has(groupKey)) {
        groups.set(groupKey, []);
      }
      groups.get(groupKey)!.push(this.taskToListItem(task));
    }

    return Array.from(groups.entries()).map(([key, items]) => ({
      id: key,
      name: this.formatGroupName(key, grouping),
      items,
    }));
  }

  private formatGroupName(key: string, grouping: string): string {
    if (grouping === 'assignee' && key === 'unassigned') {
      return 'Unassigned';
    }
    if (grouping === 'dueDate' && key === 'no-due-date') {
      return 'No Due Date';
    }
    return key;
  }

  private sortTasks(items: ListItemDto[], sortOrder: string): ListItemDto[] {
    return items.sort((a, b) => {
      switch (sortOrder) {
        case 'title':
          return a.title.localeCompare(b.title);
        case 'priority': {
          const priorityOrder = { HIGH: 0, MEDIUM: 1, LOW: 2, NONE: 3 };
          return (
            (priorityOrder[a.priority as keyof typeof priorityOrder] || 3) -
            (priorityOrder[b.priority as keyof typeof priorityOrder] || 3)
          );
        }
        case 'dueDate':
          if (!a.dueDate && !b.dueDate) return 0;
          if (!a.dueDate) return 1;
          if (!b.dueDate) return -1;
          return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
        case 'createdAt':
        default:
          return 0; // Maintain original order
      }
    });
  }

  private taskToListItem(task: Task): ListItemDto {
    return {
      id: task.id,
      title: task.title,
      status: task.status,
      priority: task.priority,
      completed: task.status === TaskStatus.DONE,
      dueDate: task.dueDate ?? undefined,
      tags: task.tags || [],
    };
  }

  private getTaskColor(task: Task): string {
    // Color based on priority
    switch (task.priority) {
      case 'HIGH':
        return '#EF4444'; // Red
      case 'MEDIUM':
        return '#F59E0B'; // Yellow
      case 'LOW':
        return '#10B981'; // Green
      default:
        return '#6B7280'; // Gray
    }
  }
}
