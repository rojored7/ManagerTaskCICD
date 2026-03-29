import { v4 as uuidv4 } from 'uuid';

// Re-export TaskStatus as enum for backwards compatibility
export enum TaskStatus {
  TODO = 'TODO',
  IN_PROGRESS = 'IN_PROGRESS',
  DONE = 'DONE',
  ARCHIVED = 'ARCHIVED',
}

export enum TaskPriority {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  URGENT = 'URGENT',
}

export interface TaskProps {
  id?: string;
  title: string;
  description?: string | null;
  userId: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  dueDate?: Date | null;
  tags?: string[];
  createdAt?: Date;
  updatedAt?: Date;
}

export interface UpdateTaskProps {
  title?: string;
  description?: string | null;
  priority?: TaskPriority;
  dueDate?: Date | null;
}

export class Task {
  private _id: string;
  private _title: string;
  private _description: string | null;
  private _userId: string;
  private _status: TaskStatus;
  private _priority: TaskPriority;
  private _dueDate: Date | null;
  private _tags: string[];
  private _createdAt: Date;
  private _updatedAt: Date;

  private constructor(props: TaskProps) {
    this._id = props.id || uuidv4();
    this._title = props.title;
    this._description = props.description || null;
    this._userId = props.userId;
    this._status = props.status || TaskStatus.TODO;
    this._priority = props.priority || TaskPriority.MEDIUM;
    this._dueDate = props.dueDate || null;
    this._tags = props.tags || [];
    this._createdAt = props.createdAt || new Date();
    this._updatedAt = props.updatedAt || new Date();
  }

  static create(props: TaskProps): Task {
    this.validateTitle(props.title);
    this.validateUserId(props.userId);

    return new Task(props);
  }

  private static validateTitle(title: string): void {
    if (!title || title.trim().length === 0) {
      throw new Error('Title is required');
    }

    if (title.length < 3 || title.length > 200) {
      throw new Error('Title must be between 3 and 200 characters');
    }
  }

  private static validateUserId(userId: string): void {
    if (!userId || userId.trim().length === 0) {
      throw new Error('User ID is required');
    }
  }

  update(props: UpdateTaskProps): void {
    if (props.title !== undefined) {
      Task.validateTitle(props.title);
      this._title = props.title;
    }

    if (props.description !== undefined) {
      this._description = props.description;
    }

    if (props.priority !== undefined) {
      this._priority = props.priority;
    }

    if (props.dueDate !== undefined) {
      this._dueDate = props.dueDate;
    }

    this._updatedAt = new Date();
  }

  changeStatus(newStatus: TaskStatus): void {
    if (!this.canTransitionTo(newStatus)) {
      throw new Error(`Cannot transition from ${this._status} to ${newStatus}`);
    }

    this._status = newStatus;
    this._updatedAt = new Date();
  }

  private canTransitionTo(newStatus: TaskStatus): boolean {
    // Any status can transition to ARCHIVED
    if (newStatus === TaskStatus.ARCHIVED) {
      return true;
    }

    // ARCHIVED cannot transition to any other status
    if (this._status === TaskStatus.ARCHIVED) {
      return false;
    }

    // Define valid transitions
    const validTransitions: Record<TaskStatus, TaskStatus[]> = {
      [TaskStatus.TODO]: [TaskStatus.IN_PROGRESS, TaskStatus.ARCHIVED],
      [TaskStatus.IN_PROGRESS]: [
        TaskStatus.TODO,
        TaskStatus.DONE,
        TaskStatus.ARCHIVED,
      ],
      [TaskStatus.DONE]: [TaskStatus.ARCHIVED],
      [TaskStatus.ARCHIVED]: [TaskStatus.ARCHIVED],
    };

    return validTransitions[this._status]?.includes(newStatus) || false;
  }

  addTag(tag: string): void {
    if (!tag || tag.trim().length === 0) {
      throw new Error('Tag cannot be empty');
    }

    if (tag.length > 30) {
      throw new Error('Tag must be 30 characters or less');
    }

    // Avoid duplicates
    if (!this._tags.includes(tag)) {
      this._tags.push(tag);
      this._updatedAt = new Date();
    }
  }

  removeTag(tag: string): void {
    const initialLength = this._tags.length;
    this._tags = this._tags.filter((t) => t !== tag);

    if (this._tags.length !== initialLength) {
      this._updatedAt = new Date();
    }
  }

  clone(): Task {
    return new Task({
      title: this._title,
      description: this._description,
      userId: this._userId,
      priority: this._priority,
      status: TaskStatus.TODO, // Reset status to TODO
      dueDate: this._dueDate,
      tags: [...this._tags], // Create a copy of tags
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  }

  toJSON(): Record<string, any> {
    return {
      id: this._id,
      title: this._title,
      description: this._description,
      userId: this._userId,
      priority: this._priority,
      status: this._status,
      dueDate: this._dueDate,
      tags: this._tags,
      createdAt: this._createdAt.toISOString(),
      updatedAt: this._updatedAt.toISOString(),
    };
  }

  // Getters
  get id(): string {
    return this._id;
  }

  get title(): string {
    return this._title;
  }

  get description(): string | null {
    return this._description;
  }

  get userId(): string {
    return this._userId;
  }

  get status(): TaskStatus {
    return this._status;
  }

  get priority(): TaskPriority {
    return this._priority;
  }

  get dueDate(): Date | null {
    return this._dueDate;
  }

  get tags(): string[] {
    return this._tags;
  }

  get createdAt(): Date {
    return this._createdAt;
  }

  get updatedAt(): Date {
    return this._updatedAt;
  }
}
