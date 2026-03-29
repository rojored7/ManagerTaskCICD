import { Injectable, Inject } from '@nestjs/common';
import { CreateTaskUseCase } from '../use-cases/create-task.use-case';
import { UpdateTaskUseCase } from '../use-cases/update-task.use-case';
import { DeleteTaskUseCase } from '../use-cases/delete-task.use-case';
import { GetTasksUseCase } from '../use-cases/get-tasks.use-case';
import { ChangeTaskStatusUseCase } from '../use-cases/change-task-status.use-case';
import { CreateTaskDto } from '../dto/create-task.dto';
import { UpdateTaskDto } from '../dto/update-task.dto';
import { TaskFiltersDto } from '../dto/task-filters.dto';
import { Task } from '../../domain/entities/task.entity';
import { Result } from '../../../common/core/result';
import * as TaskRepositoryTypes from '../ports/task.repository.interface';

@Injectable()
export class TaskService {
  constructor(
    private readonly createTaskUseCase: CreateTaskUseCase,
    private readonly updateTaskUseCase: UpdateTaskUseCase,
    private readonly deleteTaskUseCase: DeleteTaskUseCase,
    private readonly getTasksUseCase: GetTasksUseCase,
    private readonly changeTaskStatusUseCase: ChangeTaskStatusUseCase,
    @Inject('ITaskRepository')
    private readonly taskRepository: TaskRepositoryTypes.ITaskRepository,
  ) {}

  async createTask(dto: CreateTaskDto): Promise<Result<Task>> {
    return this.createTaskUseCase.execute(dto);
  }

  async updateTask(
    taskId: string,
    userId: string,
    dto: UpdateTaskDto,
  ): Promise<Result<Task>> {
    return this.updateTaskUseCase.execute(taskId, userId, dto);
  }

  async deleteTask(taskId: string, userId: string): Promise<Result<void>> {
    return this.deleteTaskUseCase.execute(taskId, userId);
  }

  async getTasks(
    userId: string,
    filters?: TaskFiltersDto,
  ): Promise<Result<Task[]>> {
    return this.getTasksUseCase.execute(userId, filters);
  }

  async getTaskById(taskId: string, userId: string): Promise<Result<Task>> {
    try {
      const task = await this.taskRepository.findById(taskId);
      if (!task) {
        return Result.fail('Task not found');
      }

      // Check ownership
      if (task.userId !== userId) {
        return Result.fail('You do not have permission to view this task');
      }

      return Result.ok(task);
    } catch (error: any) {
      return Result.fail(`Failed to get task: ${error.message}`);
    }
  }

  async changeStatus(
    taskId: string,
    userId: string,
    newStatus: string,
  ): Promise<Result<Task>> {
    return this.changeTaskStatusUseCase.execute(taskId, userId, newStatus);
  }

  async addTag(
    taskId: string,
    userId: string,
    tag: string,
  ): Promise<Result<Task>> {
    try {
      const task = await this.taskRepository.findById(taskId);
      if (!task) {
        return Result.fail('Task not found');
      }

      // Check ownership
      if (task.userId !== userId) {
        return Result.fail('You do not have permission to modify this task');
      }

      task.addTag(tag);

      const savedTask = await this.taskRepository.save(task);
      return Result.ok(savedTask);
    } catch (error: any) {
      return Result.fail(`Failed to add tag: ${error.message}`);
    }
  }

  async removeTag(
    taskId: string,
    userId: string,
    tag: string,
  ): Promise<Result<Task>> {
    try {
      const task = await this.taskRepository.findById(taskId);
      if (!task) {
        return Result.fail('Task not found');
      }

      // Check ownership
      if (task.userId !== userId) {
        return Result.fail('You do not have permission to modify this task');
      }

      task.removeTag(tag);

      const savedTask = await this.taskRepository.save(task);
      return Result.ok(savedTask);
    } catch (error: any) {
      return Result.fail(`Failed to remove tag: ${error.message}`);
    }
  }
}
