import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { TaskService } from '../../application/services/task.service';

@Injectable()
export class TaskOwnershipGuard implements CanActivate {
  constructor(private readonly taskService: TaskService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const userId = request.user?.id;

    // Check if user is authenticated
    if (!userId) {
      throw new ForbiddenException('User not authenticated');
    }

    // Get task ID from params (supports both 'id' and 'taskId')
    const params = request.params;
    if (!params) {
      // No params, allow (e.g., POST /tasks)
      return true;
    }

    const taskId = params.id || params.taskId;

    if (!taskId || taskId === '') {
      // No task ID in params, allow (e.g., POST /tasks)
      return true;
    }

    // Verify task exists and belongs to user
    const result = await this.taskService.getTaskById(taskId, userId);

    if (result.isFailure) {
      throw new NotFoundException(`Task with ID ${taskId} not found`);
    }

    // Task exists and ownership is verified by the service
    return true;
  }
}
