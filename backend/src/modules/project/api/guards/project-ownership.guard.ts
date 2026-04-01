import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { ProjectService } from '../../application/services/project.service';

@Injectable()
export class ProjectOwnershipGuard implements CanActivate {
  constructor(private readonly projectService: ProjectService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const userId = request.user?.id || request.user?.userId;

    // Check if user is authenticated
    if (!userId) {
      throw new ForbiddenException('User not authenticated');
    }

    // Get project ID from params (supports both 'id' and 'projectId')
    const params = request.params;
    if (!params) {
      // No params, allow (e.g., POST /projects)
      return true;
    }

    const projectId = params.id || params.projectId;

    if (!projectId || projectId === '') {
      // No project ID in params, allow (e.g., POST /projects)
      return true;
    }

    // Verify project exists and belongs to user
    const project = await this.projectService.findById(projectId, userId);

    if (!project) {
      throw new NotFoundException(`Project with ID ${projectId} not found`);
    }

    // Project exists and belongs to the user
    return true;
  }
}
