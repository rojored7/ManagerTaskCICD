export type TaskStatusValue = 'TODO' | 'IN_PROGRESS' | 'DONE' | 'ARCHIVED';

export class TaskStatus {
  private static readonly VALID_STATUSES: TaskStatusValue[] = [
    'TODO',
    'IN_PROGRESS',
    'DONE',
    'ARCHIVED',
  ];

  private static readonly VALID_TRANSITIONS: Record<
    TaskStatusValue,
    TaskStatusValue[]
  > = {
    TODO: ['TODO', 'IN_PROGRESS', 'ARCHIVED'],
    IN_PROGRESS: ['TODO', 'IN_PROGRESS', 'DONE', 'ARCHIVED'],
    DONE: ['DONE', 'ARCHIVED'],
    ARCHIVED: ['ARCHIVED'],
  };

  private constructor(private readonly _value: TaskStatusValue) {}

  static create(value: TaskStatusValue = 'TODO'): TaskStatus {
    if (!this.VALID_STATUSES.includes(value)) {
      throw new Error(`Invalid task status: ${value}`);
    }
    return new TaskStatus(value);
  }

  static fromString(value: string): TaskStatus {
    const normalized = value.toUpperCase();
    if (!this.VALID_STATUSES.includes(normalized as TaskStatusValue)) {
      throw new Error(`Invalid task status: ${value}`);
    }
    return new TaskStatus(normalized as TaskStatusValue);
  }

  static TODO(): TaskStatus {
    return new TaskStatus('TODO');
  }

  static IN_PROGRESS(): TaskStatus {
    return new TaskStatus('IN_PROGRESS');
  }

  static DONE(): TaskStatus {
    return new TaskStatus('DONE');
  }

  static ARCHIVED(): TaskStatus {
    return new TaskStatus('ARCHIVED');
  }

  get value(): TaskStatusValue {
    return this._value;
  }

  canTransitionTo(newStatus: TaskStatusValue): boolean {
    return TaskStatus.VALID_TRANSITIONS[this._value].includes(newStatus);
  }

  transition(newStatus: TaskStatusValue): TaskStatus {
    if (!this.canTransitionTo(newStatus)) {
      throw new Error(`Cannot transition from ${this._value} to ${newStatus}`);
    }
    return new TaskStatus(newStatus);
  }

  isTodo(): boolean {
    return this._value === 'TODO';
  }

  isInProgress(): boolean {
    return this._value === 'IN_PROGRESS';
  }

  isDone(): boolean {
    return this._value === 'DONE';
  }

  isArchived(): boolean {
    return this._value === 'ARCHIVED';
  }

  equals(other: TaskStatus): boolean {
    return this._value === other._value;
  }

  toString(): string {
    return this._value;
  }
}
