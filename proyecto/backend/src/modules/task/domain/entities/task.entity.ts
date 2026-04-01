import { v4 as uuidv4 } from 'uuid';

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
  NONE = 'NONE',
}

export interface TaskProps {
  id?: string;
  title: string;
  description?: string | null;
  userId: string;
  projectId?: string | null;
  status?: TaskStatus;
  priority?: TaskPriority;
  dueDate?: Date | null;
  tags?: string[];
  assignedTo?: string | null;
  createdAt?: Date;
  updatedAt?: Date;
}

export class Task {
  private _id: string;
  private _title: string;
  private _description: string | null;
  private _userId: string;
  private _projectId: string | null;
  private _status: TaskStatus;
  private _priority: TaskPriority;
  private _dueDate: Date | null;
  private _tags: string[];
  private _assignedTo: string | null;
  private _createdAt: Date;
  private _updatedAt: Date;

  private constructor(props: TaskProps) {
    this._id = props.id || uuidv4();
    this._title = props.title;
    this._description = props.description || null;
    this._userId = props.userId;
    this._projectId = props.projectId || null;
    this._status = props.status || TaskStatus.TODO;
    this._priority = props.priority || TaskPriority.MEDIUM;
    this._dueDate = props.dueDate || null;
    this._tags = props.tags || [];
    this._assignedTo = props.assignedTo || null;
    this._createdAt = props.createdAt || new Date();
    this._updatedAt = props.updatedAt || new Date();
  }

  static create(props: TaskProps): Task {
    if (!props.title || props.title.trim() === '') {
      throw new Error('Title is required');
    }
    if (props.title.length < 3 || props.title.length > 200) {
      throw new Error('Title must be between 3 and 200 characters');
    }
    if (!props.userId || props.userId.trim() === '') {
      throw new Error('User ID is required');
    }
    return new Task(props);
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

  get projectId(): string | null {
    return this._projectId;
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
    return [...this._tags];
  }

  get assignedTo(): string | null {
    return this._assignedTo;
  }

  get createdAt(): Date {
    return this._createdAt;
  }

  get updatedAt(): Date {
    return this._updatedAt;
  }

  // Setters
  set projectId(value: string | null) {
    this._projectId = value;
    this._updatedAt = new Date();
  }

  set title(value: string) {
    if (!value || value.trim() === '') {
      throw new Error('Title is required');
    }
    if (value.length < 3 || value.length > 200) {
      throw new Error('Title must be between 3 and 200 characters');
    }
    this._title = value;
    this._updatedAt = new Date();
  }

  set description(value: string | null) {
    this._description = value;
    this._updatedAt = new Date();
  }

  set status(value: TaskStatus) {
    this._status = value;
    this._updatedAt = new Date();
  }

  set priority(value: TaskPriority) {
    this._priority = value;
    this._updatedAt = new Date();
  }

  set dueDate(value: Date | null) {
    this._dueDate = value;
    this._updatedAt = new Date();
  }

  set assignedTo(value: string | null) {
    this._assignedTo = value;
    this._updatedAt = new Date();
  }

  // Business methods
  assignToProject(
    projectId: string | null,
    isProjectArchived: boolean = false,
  ): void {
    if (isProjectArchived) {
      throw new Error('Cannot assign task to archived project');
    }

    // Don't update timestamp if the projectId is the same
    if (this._projectId === projectId) {
      return;
    }

    this._projectId = projectId;
    this._updatedAt = new Date();
  }

  removeFromProject(): void {
    this._projectId = null;
    this._updatedAt = new Date();
  }

  // Tag management methods
  addTag(tag: string): void {
    if (!tag || tag.trim() === '') {
      throw new Error('Tag cannot be empty');
    }
    if (tag.length > 30) {
      throw new Error('Tag must be 30 characters or less');
    }
    if (!this._tags.includes(tag)) {
      this._tags.push(tag);
      this._updatedAt = new Date();
    }
  }

  removeTag(tag: string): void {
    const index = this._tags.indexOf(tag);
    if (index > -1) {
      this._tags.splice(index, 1);
      this._updatedAt = new Date();
    }
  }

  // Status change method
  changeStatus(newStatus: TaskStatus): void {
    // Validate transition
    if (this._status === TaskStatus.TODO && newStatus === TaskStatus.DONE) {
      throw new Error(`Cannot transition from ${this._status} to ${newStatus}`);
    }
    if (
      this._status === TaskStatus.DONE &&
      newStatus !== TaskStatus.DONE &&
      newStatus !== TaskStatus.ARCHIVED
    ) {
      throw new Error(`Cannot transition from ${this._status} to ${newStatus}`);
    }
    if (
      this._status === TaskStatus.ARCHIVED &&
      newStatus !== TaskStatus.ARCHIVED
    ) {
      throw new Error(`Cannot transition from ${this._status} to ${newStatus}`);
    }

    this._status = newStatus;
    this._updatedAt = new Date();
  }

  // Update method for bulk updates
  update(
    props: Partial<{
      title: string;
      description: string | null;
      priority: TaskPriority;
      dueDate: Date | null;
      tags: string[];
      assignedTo: string | null;
      projectId: string | null;
    }>,
  ): void {
    if (props.title !== undefined) {
      this.title = props.title;
    }
    if (props.description !== undefined) {
      this.description = props.description;
    }
    if (props.priority !== undefined) {
      this.priority = props.priority;
    }
    if (props.dueDate !== undefined) {
      this.dueDate = props.dueDate;
    }
    if (props.tags !== undefined) {
      this._tags = props.tags;
    }
    if (props.assignedTo !== undefined) {
      this.assignedTo = props.assignedTo;
    }
    if (props.projectId !== undefined) {
      this.projectId = props.projectId;
    }
    this._updatedAt = new Date();
  }

  // Clone method
  clone(): Task {
    return Task.create({
      // New ID will be generated automatically
      title: this._title,
      description: this._description,
      userId: this._userId,
      projectId: this._projectId,
      status: TaskStatus.TODO, // Reset to TODO for cloned task
      priority: this._priority,
      dueDate: this._dueDate,
      tags: [...this._tags],
      assignedTo: this._assignedTo,
    });
  }

  // Serialization method
  toJSON(): Record<string, any> {
    return {
      id: this._id,
      title: this._title,
      description: this._description,
      userId: this._userId,
      projectId: this._projectId,
      status: this._status,
      priority: this._priority,
      dueDate: this._dueDate ? this._dueDate.toISOString() : null,
      tags: [...this._tags],
      assignedTo: this._assignedTo,
      createdAt: this._createdAt.toISOString(),
      updatedAt: this._updatedAt.toISOString(),
    };
  }
}
