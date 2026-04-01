import {
  Controller,
  Get,
  Put,
  Body,
  Param,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { JwtAuthGuard } from '../../../auth/api/guards/jwt-auth.guard';
import { CurrentUser } from '../../../auth/api/decorators/current-user.decorator';
import type { AuthenticatedUser } from '../../../auth/api/decorators/current-user.decorator';
import { ProjectViewService } from '../../application/services/project-view.service';
import { ViewPreferencesApiDto } from '../dto/view-preferences-api.dto';
import { ProjectOwnershipGuard } from '../guards/project-ownership.guard';

@Controller('projects/:id/views')
@UseGuards(JwtAuthGuard, ProjectOwnershipGuard)
export class ProjectViewController {
  constructor(private readonly projectViewService: ProjectViewService) {}

  @Get('kanban')
  async getKanbanView(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
  ) {
    return await this.projectViewService.getKanbanView(id, user.id);
  }

  @Get('list')
  async getListView(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
  ) {
    return await this.projectViewService.getListView(id, user.id);
  }

  @Get('calendar')
  async getCalendarView(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
  ) {
    return await this.projectViewService.getCalendarView(id, user.id);
  }

  @Put('preferences')
  @HttpCode(HttpStatus.OK)
  async updateViewPreferences(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body() dto: ViewPreferencesApiDto,
  ) {
    return await this.projectViewService.updateViewPreferences(
      id,
      user.id,
      dto,
    );
  }
}
