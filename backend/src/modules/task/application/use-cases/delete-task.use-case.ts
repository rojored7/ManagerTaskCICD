import { Injectable, Inject } from '@nestjs/common';
import * as TaskRepositoryTypes from '../ports/task.repository.interface';
import { Result } from '../../../common/core/result';

@Injectable()
export class DeleteTaskUseCase {
  constructor(
    @Inject('ITaskRepository')
    private readonly taskRepository: TaskRepositoryTypes.ITaskRepository,
  ) {}

  async execute(taskId: string, userId: string): Promise<Result<void>> {
    try {
      // Find the task
      const task = await this.taskRepository.findById(taskId);
      if (!task) {
        return Result.fail('Task not found');
      }

      // Check ownership
      if (task.userId !== userId) {
        return Result.fail('You do not have permission to delete this task');
      }

      // Delete the task
      await this.taskRepository.delete(taskId);

      return Result.ok();
    } catch (error: any) {
      return Result.fail(`Failed to delete task: ${error.message}`);
    }
  }
}
