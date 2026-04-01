#!/bin/bash

echo "Fixing Task entity properly..."

# Restore clean Task entity
cat > src/modules/task/domain/entities/task.entity.ts << 'EOF'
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
      throw new Error('Task title is required');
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
      throw new Error('Task title is required');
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
  assignToProject(projectId: string): void {
    this._projectId = projectId;
    this._updatedAt = new Date();
  }

  removeFromProject(): void {
    this._projectId = null;
    this._updatedAt = new Date();
  }

  // Tag management methods
  addTag(tag: string): void {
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
}
EOF

echo "Task entity fixed correctly"