import { Injectable, Inject } from '@nestjs/common';
import * as TaskRepositoryTypes from '../ports/task.repository.interface';
import { Task, TaskStatus } from '../../domain/entities/task.entity';
import { Result } from '../../../common/core/result';

@Injectable()
export class ChangeTaskStatusUseCase {
  constructor(
    @Inject('ITaskRepository')
    private readonly taskRepository: TaskRepositoryTypes.ITaskRepository,
  ) {}

  async execute(
    taskId: string,
    userId: string,
    newStatus: string,
  ): Promise<Result<Task>> {
    try {
      // Find the task
      const task = await this.taskRepository.findById(taskId);
      if (!task) {
        return Result.fail('Task not found');
      }

      // Check ownership
      if (task.userId !== userId) {
        return Result.fail(
          'You do not have permission to change this task status',
        );
      }

      // Validate status
      if (!Object.values(TaskStatus).includes(newStatus as TaskStatus)) {
        return Result.fail('Invalid status provided');
      }

      // Change status
      const statusEnum = TaskStatus[newStatus as keyof typeof TaskStatus];
      task.changeStatus(statusEnum);

      // Save to repository
      const savedTask = await this.taskRepository.save(task);

      return Result.ok(savedTask);
    } catch (error: any) {
      // Handle domain validation errors (e.g., invalid transition)
      if (error.message && error.message.includes('Cannot transition')) {
        return Result.fail(error.message);
      }

      return Result.fail(`Failed to change task status: ${error.message}`);
    }
  }
}
