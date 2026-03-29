import { Injectable, Inject } from '@nestjs/common';
import * as TaskRepositoryTypes from '../ports/task.repository.interface';
import { Task, TaskPriority } from '../../domain/entities/task.entity';
import { UpdateTaskDto } from '../dto/update-task.dto';
import { Result } from '../../../common/core/result';

@Injectable()
export class UpdateTaskUseCase {
  constructor(
    @Inject('ITaskRepository')
    private readonly taskRepository: TaskRepositoryTypes.ITaskRepository,
  ) {}

  async execute(
    taskId: string,
    userId: string,
    dto: UpdateTaskDto,
  ): Promise<Result<Task>> {
    try {
      // Validate DTO
      const dtoErrors = dto.validate();
      if (dtoErrors.length > 0) {
        return Result.fail(dtoErrors.join(', '));
      }

      // Check if there are any changes
      if (!dto.hasChanges()) {
        return Result.fail('No updates provided');
      }

      // Find the task
      const task = await this.taskRepository.findById(taskId);
      if (!task) {
        return Result.fail('Task not found');
      }

      // Check ownership
      if (task.userId !== userId) {
        return Result.fail('You do not have permission to update this task');
      }

      // Map priority string to enum if needed
      let priority: TaskPriority | undefined;
      if (dto.priority) {
        priority = TaskPriority[dto.priority as keyof typeof TaskPriority];
      }

      // Update the task
      task.update({
        title: dto.title,
        description: dto.description,
        priority,
        dueDate: dto.dueDate,
      });

      // Save to repository
      const savedTask = await this.taskRepository.save(task);

      return Result.ok(savedTask);
    } catch (error: any) {
      return Result.fail(`Failed to update task: ${error.message}`);
    }
  }
}
