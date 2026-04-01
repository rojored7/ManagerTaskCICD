import { Injectable, Inject } from '@nestjs/common';
import * as TaskRepositoryTypes from '../ports/task.repository.interface';
import {
  Task,
  TaskStatus,
  TaskPriority,
} from '../../domain/entities/task.entity';
import { TaskFiltersDto } from '../dto/task-filters.dto';
import { Result } from '../../../common/core/result';

@Injectable()
export class GetTasksUseCase {
  constructor(
    @Inject('ITaskRepository')
    private readonly taskRepository: TaskRepositoryTypes.ITaskRepository,
  ) {}

  async execute(
    userId: string,
    filtersDto?: TaskFiltersDto,
  ): Promise<Result<Task[]>> {
    try {
      // Validate filters if provided
      if (filtersDto) {
        const filterErrors = filtersDto.validate();
        if (filterErrors.length > 0) {
          return Result.fail(filterErrors.join(', '));
        }
      }

      // Map DTO filters to repository filters
      let filters: TaskRepositoryTypes.TaskFilters | undefined;
      if (filtersDto && filtersDto.hasFilters()) {
        filters = {
          userId,
          status: filtersDto.status
            ? TaskStatus[filtersDto.status as keyof typeof TaskStatus]
            : undefined,
          priority: filtersDto.priority
            ? TaskPriority[filtersDto.priority as keyof typeof TaskPriority]
            : undefined,
          search: filtersDto.search,
          tags: filtersDto.tags,
          dueDateFrom: filtersDto.dueDateFrom,
          dueDateTo: filtersDto.dueDateTo,
        };
      }

      // Get tasks from repository
      const tasks = await this.taskRepository.findByUserId(userId, filters);

      return Result.ok(tasks);
    } catch (error: any) {
      return Result.fail(`Failed to get tasks: ${error.message}`);
    }
  }
}
