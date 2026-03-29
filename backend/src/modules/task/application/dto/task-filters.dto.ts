import { TaskStatus, TaskPriority } from '../../domain/entities/task.entity';

export interface TaskFiltersDtoProps {
  status?: TaskStatus | string;
  priority?: TaskPriority | string;
  search?: string;
  tags?: string[];
  dueDateFrom?: Date;
  dueDateTo?: Date;
}

export class TaskFiltersDto {
  public readonly status?: TaskStatus | string;
  public readonly priority?: TaskPriority | string;
  public readonly search?: string;
  public readonly tags?: string[];
  public readonly dueDateFrom?: Date;
  public readonly dueDateTo?: Date;

  constructor(props: TaskFiltersDtoProps) {
    this.status = props.status;
    this.priority = props.priority;
    this.search = props.search;
    this.tags = props.tags;
    this.dueDateFrom = props.dueDateFrom;
    this.dueDateTo = props.dueDateTo;
  }

  validate(): string[] {
    const errors: string[] = [];

    // Validate status if provided
    if (this.status !== undefined) {
      const validStatuses = ['TODO', 'IN_PROGRESS', 'DONE', 'ARCHIVED'];
      if (!validStatuses.includes(this.status)) {
        errors.push('Status must be one of: TODO, IN_PROGRESS, DONE, ARCHIVED');
      }
    }

    // Validate priority if provided
    if (this.priority !== undefined) {
      const validPriorities = ['LOW', 'MEDIUM', 'HIGH', 'URGENT'];
      if (!validPriorities.includes(this.priority)) {
        errors.push('Priority must be one of: LOW, MEDIUM, HIGH, URGENT');
      }
    }

    // Validate search if provided
    if (this.search !== undefined) {
      if (this.search.trim().length === 0) {
        errors.push('Search term cannot be empty');
      } else if (this.search.length > 100) {
        errors.push('Search term must be 100 characters or less');
      }
    }

    // Validate tags if provided
    if (this.tags !== undefined) {
      if (this.tags.length === 0) {
        errors.push('At least one tag must be provided');
      } else {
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
    }

    // Validate date range if both dates are provided
    if (this.dueDateFrom !== undefined && this.dueDateTo !== undefined) {
      if (this.dueDateFrom > this.dueDateTo) {
        errors.push(
          'Due date range is invalid: from date must be before to date',
        );
      }
    }

    return errors;
  }

  hasFilters(): boolean {
    return (
      this.status !== undefined ||
      this.priority !== undefined ||
      this.search !== undefined ||
      this.tags !== undefined ||
      this.dueDateFrom !== undefined ||
      this.dueDateTo !== undefined
    );
  }

  toObject(): Record<string, any> {
    const obj: Record<string, any> = {};

    if (this.status !== undefined) {
      obj.status = this.status;
    }

    if (this.priority !== undefined) {
      obj.priority = this.priority;
    }

    if (this.search !== undefined) {
      obj.search = this.search;
    }

    if (this.tags !== undefined) {
      obj.tags = this.tags;
    }

    if (this.dueDateFrom !== undefined) {
      obj.dueDateFrom = this.dueDateFrom;
    }

    if (this.dueDateTo !== undefined) {
      obj.dueDateTo = this.dueDateTo;
    }

    return obj;
  }
}
