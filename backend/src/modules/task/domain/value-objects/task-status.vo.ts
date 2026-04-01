export type TaskStatusValue = 'TODO' | 'IN_PROGRESS' | 'DONE' | 'CANCELLED';

// Export enum for easier usage in other modules
export enum TaskStatus {
  TODO = 'TODO',
  IN_PROGRESS = 'IN_PROGRESS',
  DONE = 'DONE',
  CANCELLED = 'CANCELLED',
}

export class TaskStatusValueObject {
  private static readonly VALID_STATUSES: TaskStatusValue[] = [
    'TODO',
    'IN_PROGRESS',
    'DONE',
    'CANCELLED',
  ];

  private static readonly VALID_TRANSITIONS: Record<
    TaskStatusValue,
    TaskStatusValue[]
  > = {
    TODO: ['TODO', 'IN_PROGRESS', 'CANCELLED'],
    IN_PROGRESS: ['TODO', 'IN_PROGRESS', 'DONE', 'CANCELLED'],
    DONE: ['DONE'], // Completed tasks cannot be changed
    CANCELLED: ['TODO', 'CANCELLED'], // Can reopen cancelled tasks
  };

  private constructor(private readonly _value: TaskStatusValue) {}

  static create(value: TaskStatusValue = 'TODO'): TaskStatusValueObject {
    if (!this.VALID_STATUSES.includes(value)) {
      throw new Error(`Invalid task status: ${value}`);
    }
    return new TaskStatusValueObject(value);
  }

  static fromString(value: string): TaskStatusValueObject {
    const normalized = value.toUpperCase();
    if (!this.VALID_STATUSES.includes(normalized as TaskStatusValue)) {
      throw new Error(`Invalid task status: ${value}`);
    }
    return new TaskStatusValueObject(normalized as TaskStatusValue);
  }

  static TODO(): TaskStatusValueObject {
    return new TaskStatusValueObject('TODO');
  }

  static IN_PROGRESS(): TaskStatusValueObject {
    return new TaskStatusValueObject('IN_PROGRESS');
  }

  static DONE(): TaskStatusValueObject {
    return new TaskStatusValueObject('DONE');
  }

  static CANCELLED(): TaskStatusValueObject {
    return new TaskStatusValueObject('CANCELLED');
  }

  get value(): TaskStatusValue {
    return this._value;
  }

  canTransitionTo(newStatus: TaskStatusValue): boolean {
    return TaskStatusValueObject.VALID_TRANSITIONS[this._value].includes(
      newStatus,
    );
  }

  transition(newStatus: TaskStatusValue): TaskStatusValueObject {
    if (!this.canTransitionTo(newStatus)) {
      throw new Error(`Cannot transition from ${this._value} to ${newStatus}`);
    }
    return new TaskStatusValueObject(newStatus);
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

  isCancelled(): boolean {
    return this._value === 'CANCELLED';
  }

  isPending(): boolean {
    return this._value === 'TODO' || this._value === 'IN_PROGRESS';
  }

  isCompleted(): boolean {
    return this._value === 'DONE';
  }

  equals(other: TaskStatusValueObject): boolean {
    return this._value === other._value;
  }

  toString(): string {
    return this._value;
  }
}
