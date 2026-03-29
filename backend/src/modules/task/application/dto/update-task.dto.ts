import { TaskPriority } from '../../domain/entities/task.entity';

export interface UpdateTaskDtoProps {
  title?: string;
  description?: string | null;
  priority?: TaskPriority | string;
  dueDate?: Date | null;
}

export class UpdateTaskDto {
  public readonly title?: string;
  public readonly description?: string | null;
  public readonly priority?: TaskPriority | string;
  public readonly dueDate?: Date | null;

  constructor(props: UpdateTaskDtoProps) {
    this.title = props.title;
    this.description = props.description;
    this.priority = props.priority;
    this.dueDate = props.dueDate;
  }

  validate(): string[] {
    const errors: string[] = [];

    // Validate title if provided
    if (this.title !== undefined) {
      if (this.title.trim().length === 0) {
        errors.push('Title cannot be empty');
      } else if (this.title.length < 3 || this.title.length > 200) {
        errors.push('Title must be between 3 and 200 characters');
      }
    }

    // Validate priority if provided
    if (this.priority !== undefined) {
      const validPriorities = ['LOW', 'MEDIUM', 'HIGH', 'URGENT'];
      if (!validPriorities.includes(this.priority)) {
        errors.push('Priority must be one of: LOW, MEDIUM, HIGH, URGENT');
      }
    }

    return errors;
  }

  hasChanges(): boolean {
    return (
      this.title !== undefined ||
      this.description !== undefined ||
      this.priority !== undefined ||
      this.dueDate !== undefined
    );
  }

  toObject(): Record<string, any> {
    const obj: Record<string, any> = {};

    if (this.title !== undefined) {
      obj.title = this.title;
    }

    if (this.description !== undefined) {
      obj.description = this.description;
    }

    if (this.priority !== undefined) {
      obj.priority = this.priority;
    }

    if (this.dueDate !== undefined) {
      obj.dueDate = this.dueDate;
    }

    return obj;
  }
}
