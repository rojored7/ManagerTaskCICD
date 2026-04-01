import {
  ExecutionContext,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { TaskOwnershipGuard } from './task-ownership.guard';
import { TaskService } from '../../application/services/task.service';
import { Result } from '../../../common/core/result';

describe('TaskOwnershipGuard', () => {
  let guard: TaskOwnershipGuard;
  let taskService: jest.Mocked<TaskService>;

  beforeEach(async () => {
    const mockTaskService = {
      getTaskById: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TaskOwnershipGuard,
        {
          provide: TaskService,
          useValue: mockTaskService,
        },
      ],
    }).compile();

    guard = module.get<TaskOwnershipGuard>(TaskOwnershipGuard);
    taskService = module.get(TaskService);
  });

  describe('canActivate', () => {
    let mockExecutionContext: ExecutionContext;
    let mockRequest: any;

    beforeEach(() => {
      mockRequest = {
        user: { id: 'user-123' },
        params: { id: 'task-123' },
      };

      mockExecutionContext = {
        switchToHttp: jest.fn().mockReturnValue({
          getRequest: jest.fn().mockReturnValue(mockRequest),
        }),
      } as unknown as ExecutionContext;
    });

    it('should return true when user owns the task', async () => {
      // Arrange
      const mockTask = {
        id: 'task-123',
        userId: 'user-123',
        title: 'Test Task',
      };
      taskService.getTaskById.mockResolvedValue(Result.ok(mockTask));

      // Act
      const result = await guard.canActivate(mockExecutionContext);

      // Assert
      expect(result).toBe(true);
      expect(taskService.getTaskById).toHaveBeenCalledWith(
        'task-123',
        'user-123',
      );
    });

    it('should throw ForbiddenException when user is not authenticated', async () => {
      // Arrange
      mockRequest.user = undefined;

      // Act & Assert
      await expect(guard.canActivate(mockExecutionContext)).rejects.toThrow(
        new ForbiddenException('User not authenticated'),
      );
    });

    it('should throw ForbiddenException when user id is missing', async () => {
      // Arrange
      mockRequest.user = {};

      // Act & Assert
      await expect(guard.canActivate(mockExecutionContext)).rejects.toThrow(
        new ForbiddenException('User not authenticated'),
      );
    });

    it('should return true when no task id is provided (for creation endpoints)', async () => {
      // Arrange
      mockRequest.params = {};

      // Act
      const result = await guard.canActivate(mockExecutionContext);

      // Assert
      expect(result).toBe(true);
      expect(taskService.getTaskById).not.toHaveBeenCalled();
    });

    it('should return true when params is undefined', async () => {
      // Arrange
      mockRequest.params = undefined;

      // Act
      const result = await guard.canActivate(mockExecutionContext);

      // Assert
      expect(result).toBe(true);
      expect(taskService.getTaskById).not.toHaveBeenCalled();
    });

    it('should throw NotFoundException when task does not exist', async () => {
      // Arrange
      taskService.getTaskById.mockResolvedValue(Result.fail('Task not found'));

      // Act & Assert
      await expect(guard.canActivate(mockExecutionContext)).rejects.toThrow(
        new NotFoundException('Task with ID task-123 not found'),
      );
      expect(taskService.getTaskById).toHaveBeenCalledWith(
        'task-123',
        'user-123',
      );
    });

    it('should handle Result failure from task service', async () => {
      // Arrange
      taskService.getTaskById.mockResolvedValue(Result.fail('Task not found'));

      // Act & Assert
      await expect(guard.canActivate(mockExecutionContext)).rejects.toThrow(
        new NotFoundException('Task with ID task-123 not found'),
      );
    });

    it('should handle different task id parameter names', async () => {
      // Arrange
      mockRequest.params = { taskId: 'task-456' };
      const mockTask = {
        id: 'task-456',
        userId: 'user-123',
        title: 'Test Task',
      };
      taskService.getTaskById.mockResolvedValue(Result.ok(mockTask));

      // Act
      const result = await guard.canActivate(mockExecutionContext);

      // Assert
      expect(result).toBe(true);
      expect(taskService.getTaskById).toHaveBeenCalledWith(
        'task-456',
        'user-123',
      );
    });

    it('should prioritize id over taskId in params', async () => {
      // Arrange
      mockRequest.params = { id: 'task-123', taskId: 'task-456' };
      const mockTask = {
        id: 'task-123',
        userId: 'user-123',
        title: 'Test Task',
      };
      taskService.getTaskById.mockResolvedValue(Result.ok(mockTask));

      // Act
      const result = await guard.canActivate(mockExecutionContext);

      // Assert
      expect(result).toBe(true);
      expect(taskService.getTaskById).toHaveBeenCalledWith(
        'task-123',
        'user-123',
      );
    });

    it('should handle service errors gracefully', async () => {
      // Arrange
      taskService.getTaskById.mockRejectedValue(new Error('Service error'));

      // Act & Assert
      await expect(guard.canActivate(mockExecutionContext)).rejects.toThrow(
        'Service error',
      );
    });

    it('should validate ownership for different users', async () => {
      // Arrange
      const users = ['user-1', 'user-2', 'user-3'];

      for (const userId of users) {
        mockRequest.user.id = userId;
        const mockTask = {
          id: 'task-123',
          userId,
          title: 'Test Task',
        };
        taskService.getTaskById.mockResolvedValue(Result.ok(mockTask));

        // Act
        const result = await guard.canActivate(mockExecutionContext);

        // Assert
        expect(result).toBe(true);
        expect(taskService.getTaskById).toHaveBeenCalledWith(
          'task-123',
          userId,
        );
      }
    });

    it('should handle null task id gracefully', async () => {
      // Arrange
      mockRequest.params = { id: null };

      // Act
      const result = await guard.canActivate(mockExecutionContext);

      // Assert
      expect(result).toBe(true);
      expect(taskService.getTaskById).not.toHaveBeenCalled();
    });

    it('should handle undefined task id gracefully', async () => {
      // Arrange
      mockRequest.params = { id: undefined };

      // Act
      const result = await guard.canActivate(mockExecutionContext);

      // Assert
      expect(result).toBe(true);
      expect(taskService.getTaskById).not.toHaveBeenCalled();
    });

    it('should handle empty string task id gracefully', async () => {
      // Arrange
      mockRequest.params = { id: '' };

      // Act
      const result = await guard.canActivate(mockExecutionContext);

      // Assert
      expect(result).toBe(true);
      expect(taskService.getTaskById).not.toHaveBeenCalled();
    });
  });
});
