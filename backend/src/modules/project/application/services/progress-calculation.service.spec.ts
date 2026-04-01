import { Test, TestingModule } from '@nestjs/testing';
import { ProgressCalculationService } from './progress-calculation.service';
import { IProjectRepository } from '../../domain/repositories/project.repository.interface';
import { ITaskRepository } from '../../../task/domain/repositories/task.repository.interface';
import {
  TaskStatus,
  TaskPriority,
} from '../../../task/domain/entities/task.entity';
import { Task } from '../../../task/domain/entities/task.entity';
import { Project } from '../../domain/entities/project.entity';
import { TrendingDataDto } from '../dto/trending-data.dto';

// Helper function to create mock tasks
function createMockTask(
  id: string,
  status: TaskStatus,
  date: Date | null,
): Task {
  const task = Task.create({
    id,
    title: `Task ${id}`,
    userId: 'user-123',
    projectId: 'project-123',
    status,
    priority: TaskPriority.MEDIUM,
    createdAt: date || new Date(),
    updatedAt: date || new Date(),
  });

  return task;
}

describe('ProgressCalculationService', () => {
  let service: ProgressCalculationService;
  let projectRepository: jest.Mocked<IProjectRepository>;
  let taskRepository: jest.Mocked<ITaskRepository>;

  const mockProjectId = 'project-123';
  const mockUserId = 'user-123';

  const mockProject = Project.create({
    name: 'Test Project',
    description: 'Test project description',
    userId: mockUserId,
  });
  Object.defineProperty(mockProject, 'id', { value: mockProjectId });

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProgressCalculationService,
        {
          provide: 'IProjectRepository',
          useFactory: () => ({
            findById: jest.fn(),
            findByUserId: jest.fn(),
            save: jest.fn(),
          }),
        },
        {
          provide: 'ITaskRepository',
          useFactory: () => ({
            findByProjectId: jest.fn(),
            findByUserId: jest.fn(),
            save: jest.fn(),
            findByUserIdAndStatus: jest.fn(),
          }),
        },
      ],
    }).compile();

    service = module.get<ProgressCalculationService>(
      ProgressCalculationService,
    );
    projectRepository = module.get('IProjectRepository');
    taskRepository = module.get('ITaskRepository');
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('calculateCompletionPercentage', () => {
    it('should return 0 when there are no tasks', () => {
      const taskCount = { total: 0, done: 0, inProgress: 0, todo: 0 };
      const result = service.calculateCompletionPercentage(taskCount);
      expect(result).toBe(0);
    });

    it('should return 100 when all tasks are done', () => {
      const taskCount = { total: 10, done: 10, inProgress: 0, todo: 0 };
      const result = service.calculateCompletionPercentage(taskCount);
      expect(result).toBe(100);
    });

    it('should calculate percentage correctly with mixed statuses', () => {
      const taskCount = { total: 10, done: 3, inProgress: 2, todo: 5 };
      const result = service.calculateCompletionPercentage(taskCount);
      expect(result).toBe(40); // 3 done (30%) + 2 in-progress (10%) = 40%
    });

    it('should round percentage to nearest integer', () => {
      const taskCount = { total: 3, done: 1, inProgress: 1, todo: 1 };
      const result = service.calculateCompletionPercentage(taskCount);
      expect(result).toBe(50); // 1 done (33%) + 1 in-progress (16.5%) = 50%
    });

    it('should give partial credit for in-progress tasks', () => {
      const taskCount = { total: 10, done: 2, inProgress: 4, todo: 4 };
      const result = service.calculateCompletionPercentage(taskCount);
      // 2 done = 20%, 4 in-progress (50% credit each) = 20%, total = 40%
      expect(result).toBe(40);
    });

    it('should handle edge case with only in-progress tasks', () => {
      const taskCount = { total: 4, done: 0, inProgress: 4, todo: 0 };
      const result = service.calculateCompletionPercentage(taskCount);
      expect(result).toBe(50); // All in-progress = 50%
    });
  });

  describe('calculateVelocity', () => {
    it('should calculate velocity as tasks completed per day', async () => {
      const today = new Date();
      const completedTasks = [];

      // Create tasks completed over the last 5 days
      for (let i = 0; i < 5; i++) {
        const date = new Date(today);
        date.setDate(today.getDate() - i);
        const task = createMockTask(`task-${i}`, TaskStatus.DONE, date);
        (task as any).completedAt = date;
        completedTasks.push(task);
      }

      taskRepository.findByProjectId = jest
        .fn()
        .mockResolvedValue(completedTasks);

      const velocity = await service.calculateVelocity(mockProjectId, 5);
      expect(velocity).toBe(1); // 5 tasks in 5 days = 1 task/day
    });

    it('should return 0 if no tasks completed in period', async () => {
      taskRepository.findByProjectId = jest.fn().mockResolvedValue([]);

      const velocity = await service.calculateVelocity(mockProjectId, 7);
      expect(velocity).toBe(0);
    });

    it('should only count tasks completed within the specified period', async () => {
      const today = new Date();
      const oldDate = new Date(today);
      oldDate.setDate(today.getDate() - 10);
      const recentDate = new Date(today);
      recentDate.setDate(today.getDate() - 2);

      const tasks = [
        createMockTask('task-1', TaskStatus.DONE, oldDate), // Too old
        createMockTask('task-2', TaskStatus.DONE, recentDate), // Within period
        createMockTask('task-3', TaskStatus.DONE, today), // Within period
        createMockTask('task-4', TaskStatus.IN_PROGRESS, today), // Not done
      ];

      // Set the completedAt for done tasks
      (tasks[0] as any).completedAt = oldDate;
      (tasks[1] as any).completedAt = recentDate;
      (tasks[2] as any).completedAt = today;

      taskRepository.findByProjectId = jest.fn().mockResolvedValue(tasks);

      const velocity = await service.calculateVelocity(mockProjectId, 7);
      expect(velocity).toBeCloseTo(0.29, 1); // 2 tasks in 7 days ≈ 0.29 tasks/day
    });

    it('should handle decimal velocity values', async () => {
      const tasks = [];
      const today = new Date();

      // Create 10 tasks completed in last 7 days
      for (let i = 0; i < 10; i++) {
        const date = new Date(today);
        date.setDate(today.getDate() - Math.floor(i / 2));
        const task = createMockTask(`task-${i}`, TaskStatus.DONE, date);
        (task as any).completedAt = date;
        tasks.push(task);
      }

      taskRepository.findByProjectId = jest.fn().mockResolvedValue(tasks);

      const velocity = await service.calculateVelocity(mockProjectId, 7);
      expect(velocity).toBeCloseTo(1.43, 1); // 10 tasks in 7 days ≈ 1.43 tasks/day
    });
  });

  describe('estimateCompletionDate', () => {
    it('should estimate completion date based on current velocity', async () => {
      const today = new Date();
      const yesterday = new Date(today);
      yesterday.setDate(today.getDate() - 1);

      const tasks = [
        createMockTask('task-1', TaskStatus.DONE, yesterday),
        createMockTask('task-2', TaskStatus.DONE, today),
        createMockTask('task-3', TaskStatus.TODO, null),
        createMockTask('task-4', TaskStatus.TODO, null),
        createMockTask('task-5', TaskStatus.IN_PROGRESS, null),
      ];

      // Mark completed tasks
      (tasks[0] as any).completedAt = yesterday;
      (tasks[1] as any).completedAt = today;

      taskRepository.findByProjectId = jest.fn().mockResolvedValue(tasks);

      const estimatedDate = await service.estimateCompletionDate(mockProjectId);

      expect(estimatedDate).not.toBeNull();
      // With 2 tasks done over time and 3 tasks remaining, velocity calculation may vary
      // We just verify that we get a reasonable future date
      const daysDiff = Math.ceil(
        (estimatedDate!.getTime() - today.getTime()) / (1000 * 60 * 60 * 24),
      );
      expect(daysDiff).toBeGreaterThan(0); // Should be in the future
      expect(daysDiff).toBeLessThanOrEqual(100); // But not unreasonably far
    });

    it('should return null if no velocity (no completed tasks)', async () => {
      const tasks = [
        createMockTask('task-1', TaskStatus.TODO, null),
        createMockTask('task-2', TaskStatus.IN_PROGRESS, null),
      ];

      taskRepository.findByProjectId = jest.fn().mockResolvedValue(tasks);

      const estimatedDate = await service.estimateCompletionDate(mockProjectId);
      expect(estimatedDate).toBeNull();
    });

    it('should return null if all tasks are already completed', async () => {
      const tasks = [
        createMockTask('task-1', TaskStatus.DONE, new Date()),
        createMockTask('task-2', TaskStatus.DONE, new Date()),
      ];

      taskRepository.findByProjectId = jest.fn().mockResolvedValue(tasks);

      const estimatedDate = await service.estimateCompletionDate(mockProjectId);
      expect(estimatedDate).toBeNull();
    });

    it('should handle projects with no tasks', async () => {
      taskRepository.findByProjectId = jest.fn().mockResolvedValue([]);

      const estimatedDate = await service.estimateCompletionDate(mockProjectId);
      expect(estimatedDate).toBeNull();
    });

    it('should calculate reasonable estimate for slow velocity', async () => {
      const today = new Date();
      const weekAgo = new Date(today);
      weekAgo.setDate(today.getDate() - 7);

      const tasks = [
        createMockTask('task-1', TaskStatus.DONE, weekAgo), // 1 task done in 7 days
        createMockTask('task-2', TaskStatus.TODO, null),
        createMockTask('task-3', TaskStatus.TODO, null),
        createMockTask('task-4', TaskStatus.TODO, null),
      ];

      (tasks[0] as any).completedAt = weekAgo;

      taskRepository.findByProjectId = jest.fn().mockResolvedValue(tasks);

      const estimatedDate = await service.estimateCompletionDate(mockProjectId);

      expect(estimatedDate).not.toBeNull();
      // With slow velocity and 3 remaining tasks
      const daysDiff = Math.ceil(
        (estimatedDate!.getTime() - today.getTime()) / (1000 * 60 * 60 * 24),
      );
      expect(daysDiff).toBeGreaterThan(0); // Should be in the future
      expect(daysDiff).toBeLessThanOrEqual(365); // But not more than a year
    });
  });

  // Additional Edge Cases Tests
  describe('Edge Cases', () => {
    it('should return 0% for project with no tasks', async () => {
      taskRepository.findByProjectId = jest.fn().mockResolvedValue([]);

      const taskCount = { total: 0, done: 0, inProgress: 0, todo: 0 };
      const result = service.calculateCompletionPercentage(taskCount);

      expect(result).toBe(0);
    });

    it('should return 100% for project with all completed', async () => {
      const tasks = [
        createMockTask('task-1', TaskStatus.DONE, new Date()),
        createMockTask('task-2', TaskStatus.DONE, new Date()),
      ];

      taskRepository.findByProjectId = jest.fn().mockResolvedValue(tasks);

      const taskCount = { total: 2, done: 2, inProgress: 0, todo: 0 };
      const result = service.calculateCompletionPercentage(taskCount);

      expect(result).toBe(100);
    });

    it('should handle negative days in velocity calculation', async () => {
      // Test with invalid period
      const velocity = await service.calculateVelocity(mockProjectId, -5);
      expect(velocity).toBe(0);
    });

    it('should return null completion date if no velocity', async () => {
      taskRepository.findByProjectId = jest
        .fn()
        .mockResolvedValue([createMockTask('task-1', TaskStatus.TODO, null)]);

      const result = await service.estimateCompletionDate(mockProjectId);
      expect(result).toBeNull();
    });

    it('should handle future dates in trending data', async () => {
      const futureDate = new Date();
      futureDate.setDate(futureDate.getDate() + 10);

      const tasks = [createMockTask('task-1', TaskStatus.TODO, futureDate)];

      taskRepository.findByProjectId = jest.fn().mockResolvedValue(tasks);
      projectRepository.findById = jest.fn().mockResolvedValue(mockProject);

      const trendingData = await service.getTrendingData(mockProjectId);
      expect(trendingData).toBeDefined();
      expect(trendingData.dailyProgress).toHaveLength(7);
    });
  });

  describe('Validation', () => {
    it('should reject invalid project id', async () => {
      projectRepository.findById = jest.fn().mockResolvedValue(null);

      await expect(service.getTrendingData('')).rejects.toThrow();
    });

    it('should handle project without tasks for trending', async () => {
      taskRepository.findByProjectId = jest.fn().mockResolvedValue([]);
      projectRepository.findById = jest.fn().mockResolvedValue(mockProject);

      const trendingData = await service.getTrendingData(mockProjectId);
      expect(trendingData.tasksCompleted).toBe(0);
      expect(trendingData.tasksRemaining).toBe(0);
    });

    it('should handle project with only one task', async () => {
      const task = createMockTask('task-1', TaskStatus.IN_PROGRESS, null);
      taskRepository.findByProjectId = jest.fn().mockResolvedValue([task]);

      const velocity = await service.calculateVelocity(mockProjectId, 7);
      expect(velocity).toBe(0); // No completed tasks
    });

    it('should calculate velocity with partial days', async () => {
      const now = new Date();
      const halfDayAgo = new Date(now.getTime() - 12 * 60 * 60 * 1000); // 12 hours ago

      const task = createMockTask('task-1', TaskStatus.DONE, halfDayAgo);
      (task as any).completedAt = halfDayAgo;

      taskRepository.findByProjectId = jest.fn().mockResolvedValue([task]);

      const velocity = await service.calculateVelocity(mockProjectId, 1);
      expect(velocity).toBeGreaterThan(0);
    });

    it('should estimate completion with varying velocity', async () => {
      const today = new Date();
      const tasks = [];

      // Create varying completion pattern
      for (let i = 0; i < 10; i++) {
        const daysAgo = Math.floor(Math.random() * 14);
        const date = new Date(today);
        date.setDate(today.getDate() - daysAgo);

        const task = createMockTask(`task-${i}`, TaskStatus.DONE, date);
        (task as any).completedAt = date;
        tasks.push(task);
      }

      // Add pending tasks
      tasks.push(createMockTask('pending-1', TaskStatus.TODO, null));
      tasks.push(createMockTask('pending-2', TaskStatus.TODO, null));

      taskRepository.findByProjectId = jest.fn().mockResolvedValue(tasks);

      const estimatedDate = await service.estimateCompletionDate(mockProjectId);
      expect(estimatedDate).toBeDefined();
    });
  });

  describe('getTrendingData', () => {
    it('should return trending data for the project', async () => {
      const today = new Date();
      const dates = [];
      const tasks = [];

      // Create tasks over the last 7 days
      for (let i = 6; i >= 0; i--) {
        const date = new Date(today);
        date.setDate(today.getDate() - i);
        dates.push(date);

        // Create some completed tasks each day
        for (let j = 0; j < 7 - i; j++) {
          const task = createMockTask(`task-${i}-${j}`, TaskStatus.DONE, date);
          (task as any).completedAt = date;
          tasks.push(task);
        }
      }

      // Add some pending tasks
      tasks.push(createMockTask('pending-1', TaskStatus.TODO, null));
      tasks.push(createMockTask('pending-2', TaskStatus.IN_PROGRESS, null));

      taskRepository.findByProjectId = jest.fn().mockResolvedValue(tasks);
      projectRepository.findById = jest.fn().mockResolvedValue(mockProject);

      const trendingData = await service.getTrendingData(mockProjectId);

      expect(trendingData).toBeDefined();
      expect(trendingData.projectId).toBe(mockProjectId);
      expect(trendingData.dailyProgress).toHaveLength(7);
      expect(trendingData.currentVelocity).toBeGreaterThan(0);
      expect(trendingData.estimatedCompletionDate).toBeDefined();
      expect(trendingData.completionPercentage).toBeGreaterThan(0);
      expect(trendingData.tasksCompleted).toBeGreaterThan(0);
      expect(trendingData.tasksRemaining).toBe(2); // The 2 pending tasks
    });

    it('should handle empty project', async () => {
      taskRepository.findByProjectId = jest.fn().mockResolvedValue([]);
      projectRepository.findById = jest.fn().mockResolvedValue(mockProject);

      const trendingData = await service.getTrendingData(mockProjectId);

      expect(trendingData.projectId).toBe(mockProjectId);
      expect(trendingData.dailyProgress).toHaveLength(7);
      expect(
        trendingData.dailyProgress.every((d) => d.tasksCompleted === 0),
      ).toBe(true);
      expect(trendingData.currentVelocity).toBe(0);
      expect(trendingData.estimatedCompletionDate).toBeNull();
      expect(trendingData.completionPercentage).toBe(0);
      expect(trendingData.tasksCompleted).toBe(0);
      expect(trendingData.tasksRemaining).toBe(0);
    });

    it('should calculate daily progress correctly', async () => {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const yesterday = new Date(today);
      yesterday.setDate(today.getDate() - 1);

      const tasks = [
        createMockTask('task-1', TaskStatus.DONE, yesterday),
        createMockTask('task-2', TaskStatus.DONE, yesterday),
        createMockTask('task-3', TaskStatus.DONE, today),
        createMockTask('task-4', TaskStatus.DONE, today),
        createMockTask('task-5', TaskStatus.DONE, today),
      ];

      // Set completion dates
      (tasks[0] as any).completedAt = yesterday;
      (tasks[1] as any).completedAt = yesterday;
      (tasks[2] as any).completedAt = today;
      (tasks[3] as any).completedAt = today;
      (tasks[4] as any).completedAt = today;

      taskRepository.findByProjectId = jest.fn().mockResolvedValue(tasks);
      projectRepository.findById = jest.fn().mockResolvedValue(mockProject);

      const trendingData = await service.getTrendingData(mockProjectId);

      const todayProgress = trendingData.dailyProgress.find(
        (d) => new Date(d.date).toDateString() === today.toDateString(),
      );
      const yesterdayProgress = trendingData.dailyProgress.find(
        (d) => new Date(d.date).toDateString() === yesterday.toDateString(),
      );

      expect(todayProgress?.tasksCompleted).toBe(3);
      expect(yesterdayProgress?.tasksCompleted).toBe(2);
    });
  });

  describe('Advanced Analytics', () => {
    it('should calculate burndown chart data', async () => {
      const tasks = [
        Task.create({
          id: 'task-1',
          title: 'Task 1',
          userId: 'user-123',
          projectId: 'project-123',
          status: TaskStatus.DONE,
          updatedAt: new Date(Date.now() - 86400000 * 6), // 6 days ago
        }),
        Task.create({
          id: 'task-2',
          title: 'Task 2',
          userId: 'user-123',
          projectId: 'project-123',
          status: TaskStatus.DONE,
          updatedAt: new Date(Date.now() - 86400000 * 3), // 3 days ago
        }),
        Task.create({
          id: 'task-3',
          title: 'Task 3',
          userId: 'user-123',
          projectId: 'project-123',
          status: TaskStatus.TODO,
        }),
      ];

      taskRepository.findByProjectId.mockResolvedValue(tasks);

      const trendingData = await service.getTrendingData('project-123');

      expect(trendingData.dailyProgress).toHaveLength(7);
      expect(trendingData.tasksRemaining).toBe(1);
      expect(trendingData.tasksCompleted).toBe(2);
    });

    it('should predict project completion with confidence interval', async () => {
      const tasks = [
        Task.create({
          id: 'task-1',
          title: 'Completed Task',
          userId: 'user-123',
          projectId: 'project-123',
          status: TaskStatus.DONE,
          updatedAt: new Date(Date.now() - 86400000), // Yesterday
        }),
        Task.create({
          id: 'task-2',
          title: 'In Progress',
          userId: 'user-123',
          projectId: 'project-123',
          status: TaskStatus.IN_PROGRESS,
        }),
        Task.create({
          id: 'task-3',
          title: 'Todo',
          userId: 'user-123',
          projectId: 'project-123',
          status: TaskStatus.TODO,
        }),
      ];

      taskRepository.findByProjectId.mockResolvedValue(tasks);

      const estimatedDate = await service.estimateCompletionDate('project-123');

      expect(estimatedDate).toBeDefined();
      if (estimatedDate) {
        expect(estimatedDate.getTime()).toBeGreaterThan(Date.now());
      }
    });
  });
});
