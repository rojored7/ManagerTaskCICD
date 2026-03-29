import { TaskPriority } from '../../domain/entities/task.entity';

export interface CreateTaskDtoProps {
  title: string;
  description?: string;
  userId: string;
  priority?: TaskPriority | string;
  dueDate?: Date;
  tags?: string[];
}

export class CreateTaskDto {
  public readonly title: string;
  public readonly description?: string;
  public readonly userId: string;
  public readonly priority?: TaskPriority | string;
  public readonly dueDate?: Date;
  public readonly tags?: string[];

  constructor(props: CreateTaskDtoProps) {
    this.title = props.title;
    this.description = props.description;
    this.userId = props.userId;
    this.priority = props.priority;
    this.dueDate = props.dueDate;
    this.tags = props.tags;
  }

  validate(): string[] {
    const errors: string[] = [];

    // Validate title
    if (!this.title || this.title.trim().length === 0) {
      errors.push('Title is required');
    } else if (this.title.length < 3 || this.title.length > 200) {
      errors.push('Title must be between 3 and 200 characters');
    }

    // Validate userId
    if (!this.userId || this.userId.trim().length === 0) {
      errors.push('User ID is required');
    }

    // Validate priority if provided
    if (this.priority !== undefined) {
      const validPriorities = ['LOW', 'MEDIUM', 'HIGH', 'URGENT'];
      if (!validPriorities.includes(this.priority)) {
        errors.push('Priority must be one of: LOW, MEDIUM, HIGH, URGENT');
      }
    }

    // Validate tags if provided
    if (this.tags !== undefined && this.tags.length > 0) {
      const hasEmptyTags = this.tags.some(
        (tag) => !tag || tag.trim().length === 0,
      );
      if (hasEmptyTags) {
        errors.push('Tags cannot contain empty values');
      }

      const hasLongTags = this.tags.some((tag) => tag.length > 30);
      if (hasLongTags) {
        errors.push('Each tag must be 30 characters or less');
      }
    }

    return errors;
  }

  toObject(): Record<string, any> {
    const obj: Record<string, any> = {
      title: this.title,
      userId: this.userId,
    };

    if (this.description !== undefined) {
      obj.description = this.description;
    }

    if (this.priority !== undefined) {
      obj.priority = this.priority;
    }

    if (this.dueDate !== undefined) {
      obj.dueDate = this.dueDate;
    }

    if (this.tags !== undefined) {
      obj.tags = this.tags;
    }

    return obj;
  }
}
