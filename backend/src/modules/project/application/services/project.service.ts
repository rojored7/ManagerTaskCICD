import {
  Injectable,
  Inject,
  NotFoundException,
  ConflictException,
  ForbiddenException,
} from '@nestjs/common';
import type { IProjectRepository } from '../../domain/repositories/project.repository.interface';
import type { ITaskRepository } from '../../../task/domain/repositories/task.repository.interface';
import { Project } from '../../domain/entities/project.entity';
import { Task, TaskStatus } from '../../../task/domain/entities/task.entity';
import { CreateProjectDto } from '../dto/create-project.dto';
import { UpdateProjectDto } from '../dto/update-project.dto';
import { ProjectDto, ProjectSettingsDto } from '../dto/project.dto';
import {
  ProjectStatsDto,
  TaskCountByStatusDto,
} from '../dto/project-stats.dto';
import { ProjectSettings } from '../../domain/value-objects/project-settings.vo';

@Injectable()
export class ProjectService {
  constructor(
    @Inject('IProjectRepository')
    private readonly projectRepository: IProjectRepository,
    @Inject('ITaskRepository')
    private readonly taskRepository: ITaskRepository,
  ) {}

  async create(userId: string, dto: CreateProjectDto): Promise<ProjectDto> {
    // Validate project name
    if (!dto.name || dto.name.trim().length === 0) {
      throw new ConflictException('Project name cannot be empty');
    }

    if (dto.name.length > 100) {
      throw new ConflictException('Project name cannot exceed 100 characters');
    }

    // Validate color format if provided
    if (dto.color && !this.isValidHexColor(dto.color)) {
      throw new ConflictException('Invalid color format');
    }

    // Check if project name already exists for user
    const existingProject = await this.projectRepository.findByUserIdAndName(
      userId,
      dto.name,
    );
    if (existingProject) {
      throw new ConflictException(
        `Project with name "${dto.name}" already exists`,
      );
    }

    // Create project settings if provided
    let settings: ProjectSettings | undefined;
    if (dto.settings) {
      settings = ProjectSettings.create(dto.settings);
    }

    // Create the project
    const project = Project.create({
      name: dto.name,
      description: dto.description || null,
      color: dto.color || '#4F46E5',
      icon: dto.icon || null,
      userId,
      settings,
    });

    // Save the project
    const savedProject = await this.projectRepository.save(project);

    // Get initial stats
    const stats = await this.calculateProjectStats(savedProject.id, userId);

    return this.toDto(savedProject, stats);
  }

  async update(
    id: string,
    userId: string,
    dto: UpdateProjectDto,
  ): Promise<ProjectDto> {
    const project = await this.projectRepository.findById(id);

    if (!project) {
      throw new NotFoundException('Project not found');
    }

    if (project.userId !== userId) {
      throw new ForbiddenException(
        'You do not have permission to update this project',
      );
    }

    if (project.isArchived) {
      throw new ConflictException('Cannot modify archived project');
    }

    // Check if name change would create a duplicate
    if (dto.name && dto.name !== project.name) {
      const existingProject = await this.projectRepository.findByUserIdAndName(
        userId,
        dto.name,
      );
      if (existingProject && existingProject.id !== id) {
        throw new ConflictException(
          `Project with name "${dto.name}" already exists`,
        );
      }
      project.updateName(dto.name);
    }

    // Update other fields
    if (dto.description !== undefined) {
      project.updateDescription(dto.description || '');
    }

    if (dto.color) {
      project.updateColor(dto.color);
    }

    if (dto.icon !== undefined) {
      project.updateIcon(dto.icon || '');
    }

    if (dto.settings) {
      const newSettings = ProjectSettings.create(dto.settings);
      project.updateSettings(newSettings);
    }

    // Save the updated project
    const savedProject = await this.projectRepository.save(project);

    // Get stats
    const stats = await this.calculateProjectStats(savedProject.id, userId);

    return this.toDto(savedProject, stats);
  }

  async delete(id: string, userId: string): Promise<void> {
    const project = await this.projectRepository.findById(id);

    if (!project) {
      throw new NotFoundException('Project not found');
    }

    if (project.userId !== userId) {
      throw new ForbiddenException(
        'You do not have permission to delete this project',
      );
    }

    if (project.isArchived) {
      throw new ConflictException(
        'Cannot delete archived project. Unarchive it first',
      );
    }

    // Unassign all tasks from this project
    const tasks = await this.taskRepository.findByUserId(userId);
    const projectTasks = tasks.filter((task) => task.projectId === id);

    for (const task of projectTasks) {
      task.projectId = null;
      await this.taskRepository.save(task);
    }

    // Delete the project
    await this.projectRepository.delete(id);
  }

  async findById(id: string, userId: string): Promise<ProjectDto | null> {
    const project = await this.projectRepository.findById(id);

    if (!project || project.userId !== userId) {
      return null;
    }

    const stats = await this.calculateProjectStats(id, userId);
    return this.toDto(project, stats);
  }

  async findByUserId(userId: string): Promise<ProjectDto[]> {
    const projects = await this.projectRepository.findByUserId(userId);
    const tasks = await this.taskRepository.findByUserId(userId);

    const projectDtos: ProjectDto[] = [];

    for (const project of projects) {
      const projectTasks = tasks.filter(
        (task) => task.projectId === project.id,
      );
      const stats = this.calculateStatsFromTasks(projectTasks);
      projectDtos.push(this.toDto(project, stats));
    }

    return projectDtos;
  }

  async archive(id: string, userId: string): Promise<ProjectDto> {
    const project = await this.projectRepository.findById(id);

    if (!project) {
      throw new NotFoundException('Project not found');
    }

    if (project.userId !== userId) {
      throw new ForbiddenException(
        'You do not have permission to archive this project',
      );
    }

    if (project.isArchived) {
      throw new ConflictException('Project is already archived');
    }

    project.archive();
    const savedProject = await this.projectRepository.save(project);

    const stats = await this.calculateProjectStats(id, userId);
    return this.toDto(savedProject, stats);
  }

  async unarchive(id: string, userId: string): Promise<ProjectDto> {
    const project = await this.projectRepository.findById(id);

    if (!project) {
      throw new NotFoundException('Project not found');
    }

    if (project.userId !== userId) {
      throw new ForbiddenException(
        'You do not have permission to unarchive this project',
      );
    }

    if (!project.isArchived) {
      throw new ConflictException('Project is not archived');
    }

    project.unarchive();
    const savedProject = await this.projectRepository.save(project);

    const stats = await this.calculateProjectStats(id, userId);
    return this.toDto(savedProject, stats);
  }

  async assignTaskToProject(
    taskId: string,
    projectId: string,
    userId: string,
  ): Promise<void> {
    const project = await this.projectRepository.findById(projectId);

    if (!project) {
      throw new NotFoundException('Project not found');
    }

    if (project.userId !== userId) {
      throw new ForbiddenException(
        'You do not have permission to assign tasks to this project',
      );
    }

    if (project.isArchived) {
      throw new ConflictException('Cannot assign tasks to archived project');
    }

    const task = await this.taskRepository.findById(taskId);

    if (!task) {
      throw new NotFoundException('Task not found');
    }

    if (task.userId !== userId) {
      throw new ForbiddenException(
        'You do not have permission to modify this task',
      );
    }

    task.projectId = projectId;
    await this.taskRepository.save(task);
  }

  async removeTaskFromProject(taskId: string, userId: string): Promise<void> {
    const task = await this.taskRepository.findById(taskId);

    if (!task) {
      throw new NotFoundException('Task not found');
    }

    if (task.userId !== userId) {
      throw new ForbiddenException(
        'You do not have permission to modify this task',
      );
    }

    if (!task.projectId) {
      throw new ConflictException('Task is not assigned to any project');
    }

    task.projectId = null;
    await this.taskRepository.save(task);
  }

  async getProjectStats(id: string, userId: string): Promise<ProjectStatsDto> {
    const project = await this.projectRepository.findById(id);

    if (!project) {
      throw new NotFoundException('Project not found');
    }

    if (project.userId !== userId) {
      throw new ForbiddenException(
        'You do not have permission to view this project',
      );
    }

    return this.calculateProjectStats(id, userId);
  }

  // Private helper methods
  private async calculateProjectStats(
    projectId: string,
    userId: string,
  ): Promise<ProjectStatsDto> {
    const tasks = await this.taskRepository.findByUserId(userId);
    const projectTasks = tasks.filter((task) => task.projectId === projectId);

    return this.calculateStatsFromTasks(projectTasks);
  }

  private calculateStatsFromTasks(tasks: Task[]): ProjectStatsDto {
    const tasksByStatus: TaskCountByStatusDto = {
      todo: 0,
      inProgress: 0,
      done: 0,
      archived: 0,
    };

    let overdueTaskCount = 0;
    const now = new Date();

    for (const task of tasks) {
      // Count by status
      switch (task.status) {
        case TaskStatus.TODO:
          tasksByStatus.todo++;
          break;
        case TaskStatus.IN_PROGRESS:
          tasksByStatus.inProgress++;
          break;
        case TaskStatus.DONE:
          tasksByStatus.done++;
          break;
        case TaskStatus.ARCHIVED:
          tasksByStatus.archived++;
          break;
      }

      // Count overdue tasks
      if (
        task.dueDate &&
        task.dueDate < now &&
        task.status !== TaskStatus.DONE &&
        task.status !== TaskStatus.ARCHIVED
      ) {
        overdueTaskCount++;
      }
    }

    const totalTasks = tasks.length;
    const activeTaskCount = tasksByStatus.todo + tasksByStatus.inProgress;
    const completionPercentage =
      totalTasks > 0 ? (tasksByStatus.done / totalTasks) * 100 : 0;

    return {
      totalTasks,
      tasksByStatus,
      completionPercentage,
      activeTaskCount,
      overdueTaskCount,
    };
  }

  private toDto(project: Project, stats: ProjectStatsDto): ProjectDto {
    const settingsDto: ProjectSettingsDto = {
      defaultView: (project.settings?.defaultView as any) || 'list',
      sortOrder: (project.settings?.sortOrder as any) || 'createdAt',
      groupBy: (project.settings?.taskGrouping as any) || 'none',
      showCompletedTasks: project.settings?.showCompletedTasks ?? true,
      showSubtasks: true, // Default value since not in ProjectSettings
      theme: 'light', // Default value since not in ProjectSettings
    };

    return {
      id: project.id,
      name: project.name,
      description: project.description,
      color: project.color,
      icon: project.icon,
      userId: project.userId,
      isArchived: project.isArchived,
      settings: settingsDto,
      stats,
      createdAt: project.createdAt,
      updatedAt: project.updatedAt,
    };
  }

  private isValidHexColor(color: string): boolean {
    return /^#([0-9A-F]{3}){1,2}$/i.test(color);
  }
}
