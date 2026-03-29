import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  ITaskRepository,
  TaskFilters,
} from '../../../application/ports/task.repository.interface';
import { Task } from '../../../domain/entities/task.entity';
import { TaskEntity } from '../entities/task.entity';
import { TaskMapper } from '../mappers/task.mapper';

/**
 * Concrete implementation of ITaskRepository using TypeORM
 * Handles persistence operations for Task entities
 */
@Injectable()
export class TaskRepository implements ITaskRepository {
  constructor(
    @InjectRepository(TaskEntity)
    private readonly repository: Repository<TaskEntity>,
  ) {}

  /**
   * Find a task by its ID
   * @param id - The task ID
   * @returns The task if found, null otherwise
   */
  async findById(id: string): Promise<Task | null> {
    const entity = await this.repository.findOne({ where: { id } });
    return entity ? TaskMapper.toDomain(entity) : null;
  }

  /**
   * Find all tasks for a specific user with optional filters
   * @param userId - The user ID
   * @param filters - Optional filters to apply
   * @returns Array of tasks matching the criteria
   */
  async findByUserId(userId: string, filters?: TaskFilters): Promise<Task[]> {
    const query = this.repository
      .createQueryBuilder('task')
      .where('task.userId = :userId', { userId });

    // Apply status filter
    if (filters?.status) {
      query.andWhere('task.status = :status', { status: filters.status });
    }

    // Apply priority filter
    if (filters?.priority) {
      query.andWhere('task.priority = :priority', {
        priority: filters.priority,
      });
    }

    // Apply search filter (searches in title and description)
    if (filters?.search) {
      query.andWhere(
        '(task.title ILIKE :search OR task.description ILIKE :search)',
        {
          search: `%${filters.search}%`,
        },
      );
    }

    // Apply tags filter (searches for any of the provided tags)
    if (filters?.tags && filters.tags.length > 0) {
      const tagConditions = filters.tags.map((tag, index) => {
        const paramName = `tag${index}`;
        query.setParameter(paramName, `%${tag}%`);
        return `task.tags ILIKE :${paramName}`;
      });
      query.andWhere(`(${tagConditions.join(' OR ')})`);
    }

    // Apply due date range filters
    if (filters?.dueDateFrom) {
      query.andWhere('task.dueDate >= :dueDateFrom', {
        dueDateFrom: filters.dueDateFrom,
      });
    }

    if (filters?.dueDateTo) {
      query.andWhere('task.dueDate <= :dueDateTo', {
        dueDateTo: filters.dueDateTo,
      });
    }

    // Order by creation date (most recent first)
    query.orderBy('task.createdAt', 'DESC');

    const entities = await query.getMany();
    return entities.map((entity) => TaskMapper.toDomain(entity));
  }

  /**
   * Save a task (create or update)
   * @param task - The task to save
   * @returns The saved task
   */
  async save(task: Task): Promise<Task> {
    const entity = TaskMapper.toPersistence(task);
    const savedEntity = await this.repository.save(entity);
    return TaskMapper.toDomain(savedEntity);
  }

  /**
   * Delete a task by its ID
   * @param id - The task ID
   */
  async delete(id: string): Promise<void> {
    await this.repository.delete(id);
  }

  /**
   * Check if a task exists by its ID
   * @param id - The task ID
   * @returns True if the task exists, false otherwise
   */
  async existsById(id: string): Promise<boolean> {
    const count = await this.repository.count({ where: { id } });
    return count > 0;
  }
}
