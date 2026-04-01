export class DailyProgressDto {
  date: Date;
  tasksCompleted: number;
  cumulativeCompleted: number;
}

export class TrendingDataDto {
  projectId: string;
  dailyProgress: DailyProgressDto[];
  currentVelocity: number;
  estimatedCompletionDate: Date | null;
  completionPercentage: number;
  tasksCompleted: number;
  tasksRemaining: number;
}

export class TaskCountDto {
  total: number;
  done: number;
  inProgress: number;
  todo: number;
}
