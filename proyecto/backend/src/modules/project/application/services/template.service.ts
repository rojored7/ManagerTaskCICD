import { Injectable, NotFoundException, Inject } from '@nestjs/common';
import type { IProjectRepository } from '../../domain/repositories/project.repository.interface';
import type { ITaskRepository } from '../../../task/domain/repositories/task.repository.interface';
import { TemplateDto } from '../dto/template.dto';
import { ProjectDto } from '../dto/project.dto';
import { Project } from '../../domain/entities/project.entity';
import {
  Task,
  TaskStatus,
  TaskPriority,
} from '../../../task/domain/entities/task.entity';

interface TemplateTask {
  title: string;
  description?: string;
  priority: TaskPriority;
  tags?: string[];
}

interface ProjectTemplate {
  name: string;
  description: string;
  tags: string[];
  tasks: TemplateTask[];
}

@Injectable()
export class TemplateService {
  private readonly templates: ProjectTemplate[] = [
    {
      name: 'Personal Tasks',
      description: 'A simple template for personal task management',
      tags: ['personal', 'productivity'],
      tasks: [
        {
          title: 'Daily Routine',
          description: 'Complete daily routine tasks',
          priority: TaskPriority.HIGH,
          tags: ['daily'],
        },
        {
          title: 'Weekly Goals',
          description: 'Review and complete weekly goals',
          priority: TaskPriority.MEDIUM,
          tags: ['weekly'],
        },
        {
          title: 'Monthly Review',
          description: 'Review monthly progress and plan ahead',
          priority: TaskPriority.LOW,
          tags: ['monthly'],
        },
        {
          title: 'Inbox Processing',
          description: 'Process and organize inbox items',
          priority: TaskPriority.MEDIUM,
          tags: ['organization'],
        },
      ],
    },
    {
      name: 'Sprint Planning',
      description: 'Agile sprint planning and tracking',
      tags: ['agile', 'scrum', 'development'],
      tasks: [
        {
          title: 'Sprint Kickoff Meeting',
          description: 'Conduct sprint planning and story estimation',
          priority: TaskPriority.HIGH,
          tags: ['planning'],
        },
        {
          title: 'Define Sprint Goals',
          description: 'Set clear objectives for the sprint',
          priority: TaskPriority.HIGH,
          tags: ['planning'],
        },
        {
          title: 'User Story Refinement',
          description: 'Refine and clarify user stories',
          priority: TaskPriority.MEDIUM,
          tags: ['backlog'],
        },
        {
          title: 'Daily Standup',
          description: 'Daily team synchronization',
          priority: TaskPriority.MEDIUM,
          tags: ['daily'],
        },
        {
          title: 'Sprint Review',
          description: 'Demo completed work to stakeholders',
          priority: TaskPriority.HIGH,
          tags: ['review'],
        },
        {
          title: 'Sprint Retrospective',
          description: 'Team reflection and improvement discussion',
          priority: TaskPriority.MEDIUM,
          tags: ['improvement'],
        },
      ],
    },
    {
      name: 'Event Planning',
      description: 'Event organization and management',
      tags: ['events', 'planning', 'coordination'],
      tasks: [
        {
          title: 'Define Event Objectives',
          description: 'Establish clear goals and success metrics',
          priority: TaskPriority.HIGH,
          tags: ['planning'],
        },
        {
          title: 'Create Budget',
          description: 'Develop and approve event budget',
          priority: TaskPriority.HIGH,
          tags: ['finance'],
        },
        {
          title: 'Book Venue',
          description: 'Research and secure event location',
          priority: TaskPriority.URGENT,
          tags: ['logistics'],
        },
        {
          title: 'Arrange Catering',
          description: 'Select and coordinate food services',
          priority: TaskPriority.HIGH,
          tags: ['logistics'],
        },
        {
          title: 'Send Invitations',
          description: 'Create and distribute event invitations',
          priority: TaskPriority.HIGH,
          tags: ['communication'],
        },
        {
          title: 'Coordinate Speakers',
          description: 'Confirm speakers and agenda',
          priority: TaskPriority.HIGH,
          tags: ['coordination'],
        },
        {
          title: 'Setup Registration',
          description: 'Create registration process and tracking',
          priority: TaskPriority.MEDIUM,
          tags: ['logistics'],
        },
        {
          title: 'Post-Event Follow-up',
          description: 'Thank participants and gather feedback',
          priority: TaskPriority.LOW,
          tags: ['follow-up'],
        },
      ],
    },
    {
      name: 'Bug Tracking',
      description: 'Bug tracking and resolution',
      tags: ['development', 'qa', 'bugs'],
      tasks: [
        {
          title: 'Critical Bug Fixes',
          description: 'Address critical production issues',
          priority: TaskPriority.URGENT,
          tags: ['critical', 'production'],
        },
        {
          title: 'High Priority Bugs',
          description: 'Fix high-impact user-facing bugs',
          priority: TaskPriority.HIGH,
          tags: ['bugs'],
        },
        {
          title: 'Performance Issues',
          description: 'Investigate and resolve performance problems',
          priority: TaskPriority.MEDIUM,
          tags: ['performance'],
        },
      ],
    },
  ];

  constructor(
    @Inject('IProjectRepository')
    private readonly projectRepository: IProjectRepository,
    @Inject('ITaskRepository')
    private readonly taskRepository: ITaskRepository,
  ) {}

  getAvailableTemplates(): TemplateDto[] {
    return this.templates.map((template) => ({
      id: this.generateTemplateId(template.name),
      name: template.name,
      description: template.description,
      icon: undefined,
      color: '#4F46E5',
      settings: {
        defaultView: 'kanban',
        sortOrder: 'createdAt',
        groupBy: 'status',
        showCompletedTasks: true,
        showSubtasks: false,
        theme: 'light',
      },
      tasks: template.tasks.map((t) => ({
        title: t.title,
        description: t.description || undefined,
        priority: t.priority.toString() as any,
        estimatedHours: undefined,
        tags: t.tags || [],
      })),
      taskCount: template.tasks.length,
      tags: template.tags || [],
      isBuiltIn: true,
      userId: undefined,
      createdAt: new Date(),
      updatedAt: new Date(),
    }));
  }

  async createFromTemplate(
    userId: string,
    templateName: string,
    projectName: string,
  ): Promise<ProjectDto> {
    const template = this.templates.find((t) => t.name === templateName);

    if (!template) {
      throw new NotFoundException(`Template '${templateName}' not found`);
    }

    // Create the project
    const project = Project.create({
      name: projectName,
      description: template.description,
      userId,
    });

    const savedProject = await this.projectRepository.save(project);

    // Create tasks from template
    const taskPromises = template.tasks.map((templateTask) => {
      const task = Task.create({
        title: templateTask.title,
        description: templateTask.description || '',
        userId,
        projectId: savedProject.id,
        status: TaskStatus.TODO,
        priority: templateTask.priority,
        tags: templateTask.tags || [],
      });

      return this.taskRepository.save(task);
    });

    await Promise.all(taskPromises);

    // Return project DTO
    return {
      id: savedProject.id,
      name: savedProject.name,
      description: savedProject.description,
      color: savedProject.color,
      icon: savedProject.icon,
      userId: savedProject.userId,
      isArchived: savedProject.isArchived,
      settings: {
        defaultView: savedProject.settings.defaultView,
        sortOrder: savedProject.settings.sortOrder,
        groupBy: savedProject.settings.taskGrouping || 'status',
        showCompletedTasks: savedProject.settings.showCompletedTasks,
        showSubtasks: savedProject.settings.showSubtasks ?? false,
        theme: 'light',
      },
      createdAt: savedProject.createdAt,
      updatedAt: savedProject.updatedAt,
    };
  }

  async saveAsTemplate(
    projectId: string,
    userId: string,
    templateName: string,
  ): Promise<TemplateDto> {
    const project = await this.projectRepository.findById(projectId);

    if (!project || project.userId !== userId) {
      throw new NotFoundException('Project not found');
    }

    const tasks = await this.taskRepository.findByProjectId(projectId);

    // Create template DTO from project
    const allTags = new Set<string>();
    tasks.forEach((task) => {
      if (task.tags) {
        task.tags.forEach((tag) => allTags.add(tag));
      }
    });

    return {
      id: this.generateTemplateId(templateName),
      name: templateName,
      description: project.description || '',
      icon: undefined,
      color: project.color,
      settings: {
        defaultView: project.settings?.defaultView || 'kanban',
        sortOrder: project.settings?.sortOrder || 'createdAt',
        groupBy: project.settings?.taskGrouping || 'status',
        showCompletedTasks: project.settings?.showCompletedTasks ?? true,
        showSubtasks: project.settings?.showSubtasks ?? false,
        theme: 'light',
      },
      tasks: tasks.map((task) => ({
        title: task.title,
        description: task.description || undefined,
        priority: task.priority.toString() as any,
        estimatedHours: undefined,
        tags: task.tags || [],
      })),
      taskCount: tasks.length,
      tags: Array.from(allTags),
      isBuiltIn: false,
      isCustom: true,
      userId: userId,
      createdAt: new Date(),
      updatedAt: new Date(),
    } as TemplateDto & { isCustom: boolean };
  }

  private generateTemplateId(name: string): string {
    return name.toLowerCase().replace(/\s+/g, '-');
  }
}
