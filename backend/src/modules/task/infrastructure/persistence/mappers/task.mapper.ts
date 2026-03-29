import {
  Task,
  TaskStatus,
  TaskPriority,
} from '../../../domain/entities/task.entity';
import { TaskEntity } from '../entities/task.entity';

/**
 * Mapper responsible for converting between Task domain entity and TaskEntity persistence model
 */
export class TaskMapper {
  /**
   * Converts a TaskEntity (from database) to Task domain entity
   * @param entity - The TaskEntity from the database
   * @returns The Task domain entity
   */
  static toDomain(entity: TaskEntity): Task {
    return Task.create({
      id: entity.id,
      title: entity.title,
      description: entity.description,
      userId: entity.userId,
      status: entity.status as TaskStatus,
      priority: entity.priority as TaskPriority,
      dueDate: entity.dueDate,
      tags: entity.tags
        ? entity.tags.split(',').filter((tag) => tag.length > 0)
        : [],
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
    });
  }

  /**
   * Converts a Task domain entity to TaskEntity for persistence
   * @param task - The Task domain entity
   * @returns The TaskEntity for database persistence
   */
  static toPersistence(task: Task): TaskEntity {
    const entity = new TaskEntity();
    entity.id = task.id;
    entity.title = task.title;
    entity.description = task.description;
    entity.userId = task.userId;
    entity.status = task.status;
    entity.priority = task.priority;
    entity.dueDate = task.dueDate;
    entity.tags = task.tags.join(',');
    entity.createdAt = task.createdAt;
    entity.updatedAt = task.updatedAt;
    return entity;
  }
}
