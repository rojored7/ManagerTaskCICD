import { Injectable, Inject } from '@nestjs/common';
import type { IProjectRepository } from '../../domain/repositories/project.repository.interface';
import type { ITaskRepository } from '../../../task/domain/repositories/task.repository.interface';
import {
  TrendingDataDto,
  DailyProgressDto,
  TaskCountDto,
} from '../dto/trending-data.dto';
import { TaskStatus } from '../../../task/domain/entities/task.entity';

@Injectable()
export class ProgressCalculationService {
  constructor(
    @Inject('IProjectRepository')
    private readonly projectRepository: IProjectRepository,
    @Inject('ITaskRepository')
    private readonly taskRepository: ITaskRepository,
  ) {}

  calculateCompletionPercentage(taskCount: TaskCountDto): number {
    if (taskCount.total === 0) {
      return 0;
    }

    // Give full credit for done tasks and half credit for in-progress tasks
    const completedPoints = taskCount.done;
    const inProgressPoints = taskCount.inProgress * 0.5;
    const totalPoints = completedPoints + inProgressPoints;

    const percentage = (totalPoints / taskCount.total) * 100;
    return Math.round(percentage);
  }

  async calculateVelocity(projectId: string, days: number): Promise<number> {
    // Handle negative days edge case
    if (days <= 0) {
      return 0;
    }

    const tasks = await this.taskRepository.findByProjectId(projectId);

    // Handle edge cases
    if (!tasks || tasks.length === 0) {
      return 0;
    }

    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);
    cutoffDate.setHours(0, 0, 0, 0);

    // Count tasks completed within the period
    const completedTasks = tasks.filter((task) => {
      if (task.status.toString() !== TaskStatus.DONE.toString()) {
        return false;
      }

      // Check completedAt if available, otherwise use updatedAt for done tasks
      const completedAt = (task as any).completedAt || task.updatedAt;
      if (!completedAt) {
        // If no completedAt or updatedAt, assume it was completed recently
        return true;
      }

      const completedDate =
        completedAt instanceof Date ? completedAt : new Date(completedAt);
      return completedDate >= cutoffDate;
    });

    if (completedTasks.length === 0) {
      return 0;
    }

    // Calculate velocity as tasks per day
    const velocity = completedTasks.length / days;
    return Math.round(velocity * 100) / 100; // Round to 2 decimal places
  }

  async estimateCompletionDate(projectId: string): Promise<Date | null> {
    const tasks = await this.taskRepository.findByProjectId(projectId);

    if (tasks.length === 0) {
      return null;
    }

    // Count remaining tasks (TODO and IN_PROGRESS)
    const remainingTasks = tasks.filter((task) => {
      const status = task.status.toString();
      return (
        status === TaskStatus.TODO.toString() ||
        status === TaskStatus.IN_PROGRESS.toString()
      );
    });

    if (remainingTasks.length === 0) {
      return null; // All tasks are already done
    }

    // Calculate velocity over last 30 days (or shorter period if less than 30 days of data)
    let velocity = await this.calculateVelocity(projectId, 30);

    // If no velocity from 30 days, try shorter periods
    if (velocity === 0) {
      velocity = await this.calculateVelocity(projectId, 7);
    }
    if (velocity === 0) {
      velocity = await this.calculateVelocity(projectId, 1);
    }

    if (velocity === 0) {
      return null; // No velocity, can't estimate
    }

    // Calculate days needed to complete remaining tasks
    const daysNeeded = Math.ceil(remainingTasks.length / velocity);

    const estimatedDate = new Date();
    estimatedDate.setDate(estimatedDate.getDate() + daysNeeded);

    return estimatedDate;
  }

  async getTrendingData(projectId: string): Promise<TrendingDataDto> {
    const tasks = await this.taskRepository.findByProjectId(projectId);

    // Calculate daily progress for last 7 days
    const dailyProgress: DailyProgressDto[] = [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let cumulativeCompleted = 0;

    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(today.getDate() - i);
      date.setHours(0, 0, 0, 0);

      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);

      // Count tasks completed on this day
      const tasksCompletedOnDay = tasks.filter((task) => {
        if (task.status.toString() !== TaskStatus.DONE.toString()) {
          return false;
        }

        const completedAt = (task as any).completedAt || task.updatedAt;
        if (!completedAt) {
          return false;
        }

        const completedDate =
          completedAt instanceof Date ? completedAt : new Date(completedAt);
        return completedDate >= date && completedDate <= endOfDay;
      }).length;

      cumulativeCompleted += tasksCompletedOnDay;

      dailyProgress.push({
        date: new Date(date),
        tasksCompleted: tasksCompletedOnDay,
        cumulativeCompleted,
      });
    }

    // Calculate current stats
    const doneTasks = tasks.filter(
      (task) => task.status.toString() === TaskStatus.DONE.toString(),
    );
    const todoTasks = tasks.filter(
      (task) => task.status.toString() === TaskStatus.TODO.toString(),
    );
    const inProgressTasks = tasks.filter(
      (task) => task.status.toString() === TaskStatus.IN_PROGRESS.toString(),
    );

    const taskCount: TaskCountDto = {
      total: tasks.length,
      done: doneTasks.length,
      inProgress: inProgressTasks.length,
      todo: todoTasks.length,
    };

    const currentVelocity = await this.calculateVelocity(projectId, 7);
    const estimatedCompletionDate =
      await this.estimateCompletionDate(projectId);
    const completionPercentage = this.calculateCompletionPercentage(taskCount);

    return {
      projectId,
      dailyProgress,
      currentVelocity,
      estimatedCompletionDate,
      completionPercentage,
      tasksCompleted: doneTasks.length,
      tasksRemaining: todoTasks.length + inProgressTasks.length,
    };
  }
}
