import { Injectable, Inject } from '@nestjs/common';
import * as TaskRepositoryTypes from '../ports/task.repository.interface';
import { Task, TaskPriority } from '../../domain/entities/task.entity';
import { CreateTaskDto } from '../dto/create-task.dto';
import { Result } from '../../../common/core/result';

@Injectable()
export class CreateTaskUseCase {
  constructor(
    @Inject('ITaskRepository')
    private readonly taskRepository: TaskRepositoryTypes.ITaskRepository,
  ) {}

  async execute(dto: CreateTaskDto): Promise<Result<Task>> {
    try {
      // Validate DTO
      const dtoErrors = dto.validate();
      if (dtoErrors.length > 0) {
        return Result.fail(dtoErrors.join(', '));
      }

      // Map priority string to enum if needed
      let priority: TaskPriority | undefined;
      if (dto.priority) {
        priority = TaskPriority[dto.priority as keyof typeof TaskPriority];
      }

      // Create domain entity
      const task = Task.create({
        title: dto.title,
        description: dto.description,
        userId: dto.userId,
        priority,
        dueDate: dto.dueDate,
        tags: dto.tags,
      });

      // Save to repository
      const savedTask = await this.taskRepository.save(task);

      return Result.ok(savedTask);
    } catch (error: any) {
      // Handle domain validation errors
      if (
        error.message &&
        (error.message.includes('Title') ||
          error.message.includes('User ID') ||
          error.message.includes('Tag'))
      ) {
        return Result.fail(error.message);
      }

      // Handle repository errors
      return Result.fail(`Failed to create task: ${error.message}`);
    }
  }
}
