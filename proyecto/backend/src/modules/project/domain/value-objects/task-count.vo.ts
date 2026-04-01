import { TaskStatus } from '../../../task/domain/value-objects/task-status.vo';

export interface TaskCountProps {
  total: number;
  completed: number;
  pending: number;
  byStatus: Record<TaskStatus, number>;
}

export class TaskCount {
  private readonly _total: number;
  private readonly _completed: number;
  private readonly _pending: number;
  private readonly _byStatus: Record<TaskStatus, number>;

  private constructor(
    total: number,
    completed: number,
    pending: number,
    byStatus: Record<TaskStatus, number>,
  ) {
    this._total = total;
    this._completed = completed;
    this._pending = pending;
    this._byStatus = byStatus;

    // Freeze to ensure immutability
    Object.freeze(this);
    Object.freeze(this._byStatus);
  }

  static create(taskStatuses: TaskStatus[]): TaskCount {
    const byStatus: Record<TaskStatus, number> = {
      [TaskStatus.TODO]: 0,
      [TaskStatus.IN_PROGRESS]: 0,
      [TaskStatus.DONE]: 0,
      [TaskStatus.CANCELLED]: 0,
    };

    // Count tasks by status
    for (const status of taskStatuses) {
      byStatus[status]++;
    }

    const total = taskStatuses.length;
    const completed = byStatus[TaskStatus.DONE];
    const pending =
      byStatus[TaskStatus.TODO] + byStatus[TaskStatus.IN_PROGRESS];

    return new TaskCount(total, completed, pending, byStatus);
  }

  get total(): number {
    return this._total;
  }

  get completed(): number {
    return this._completed;
  }

  get pending(): number {
    return this._pending;
  }

  get byStatus(): Record<TaskStatus, number> {
    return { ...this._byStatus }; // Return a copy to maintain immutability
  }

  getCompletionPercentage(): number {
    if (this._total === 0) return 0;

    // Exclude cancelled tasks from calculation
    const totalExcludingCancelled =
      this._total - this._byStatus[TaskStatus.CANCELLED];
    if (totalExcludingCancelled === 0) return 0;

    return Math.round((this._completed / totalExcludingCancelled) * 100);
  }

  equals(other: TaskCount | null | undefined): boolean {
    if (!other) return false;
    if (!(other instanceof TaskCount)) return false;

    return (
      this._total === other._total &&
      this._completed === other._completed &&
      this._pending === other._pending &&
      this._byStatus[TaskStatus.TODO] === other._byStatus[TaskStatus.TODO] &&
      this._byStatus[TaskStatus.IN_PROGRESS] ===
        other._byStatus[TaskStatus.IN_PROGRESS] &&
      this._byStatus[TaskStatus.DONE] === other._byStatus[TaskStatus.DONE] &&
      this._byStatus[TaskStatus.CANCELLED] ===
        other._byStatus[TaskStatus.CANCELLED]
    );
  }

  toJSON(): TaskCountProps {
    return {
      total: this._total,
      completed: this._completed,
      pending: this._pending,
      byStatus: { ...this._byStatus },
    };
  }

  static fromJSON(json: TaskCountProps): TaskCount {
    return new TaskCount(
      json.total,
      json.completed,
      json.pending,
      json.byStatus,
    );
  }
}
