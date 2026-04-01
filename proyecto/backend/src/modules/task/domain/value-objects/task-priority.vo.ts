export type TaskPriorityValue = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';

export class TaskPriority {
  private static readonly VALID_PRIORITIES: TaskPriorityValue[] = [
    'LOW',
    'MEDIUM',
    'HIGH',
    'URGENT',
  ];

  private static readonly PRIORITY_VALUES: Record<TaskPriorityValue, number> = {
    LOW: 1,
    MEDIUM: 2,
    HIGH: 3,
    URGENT: 4,
  };

  private static readonly PRIORITY_COLORS: Record<TaskPriorityValue, string> = {
    LOW: 'gray',
    MEDIUM: 'blue',
    HIGH: 'orange',
    URGENT: 'red',
  };

  private constructor(private readonly _value: TaskPriorityValue) {}

  static create(value: TaskPriorityValue = 'MEDIUM'): TaskPriority {
    if (!this.VALID_PRIORITIES.includes(value)) {
      throw new Error(`Invalid task priority: ${value}`);
    }
    return new TaskPriority(value);
  }

  static fromString(value: string): TaskPriority {
    const normalized = value.toUpperCase();
    if (!this.VALID_PRIORITIES.includes(normalized as TaskPriorityValue)) {
      throw new Error(`Invalid task priority: ${value}`);
    }
    return new TaskPriority(normalized as TaskPriorityValue);
  }

  static LOW(): TaskPriority {
    return new TaskPriority('LOW');
  }

  static MEDIUM(): TaskPriority {
    return new TaskPriority('MEDIUM');
  }

  static HIGH(): TaskPriority {
    return new TaskPriority('HIGH');
  }

  static URGENT(): TaskPriority {
    return new TaskPriority('URGENT');
  }

  get value(): TaskPriorityValue {
    return this._value;
  }

  getNumericValue(): number {
    return TaskPriority.PRIORITY_VALUES[this._value];
  }

  getColor(): string {
    return TaskPriority.PRIORITY_COLORS[this._value];
  }

  getDisplayName(): string {
    return this._value.charAt(0) + this._value.slice(1).toLowerCase();
  }

  isLow(): boolean {
    return this._value === 'LOW';
  }

  isMedium(): boolean {
    return this._value === 'MEDIUM';
  }

  isHigh(): boolean {
    return this._value === 'HIGH';
  }

  isUrgent(): boolean {
    return this._value === 'URGENT';
  }

  isHigherThan(other: TaskPriority): boolean {
    return this.getNumericValue() > other.getNumericValue();
  }

  isLowerThan(other: TaskPriority): boolean {
    return this.getNumericValue() < other.getNumericValue();
  }

  isEqualTo(other: TaskPriority): boolean {
    return this.getNumericValue() === other.getNumericValue();
  }

  isHigherOrEqualTo(other: TaskPriority): boolean {
    return this.getNumericValue() >= other.getNumericValue();
  }

  isLowerOrEqualTo(other: TaskPriority): boolean {
    return this.getNumericValue() <= other.getNumericValue();
  }

  equals(other: TaskPriority): boolean {
    return this._value === other._value;
  }

  toString(): string {
    return this._value;
  }
}
