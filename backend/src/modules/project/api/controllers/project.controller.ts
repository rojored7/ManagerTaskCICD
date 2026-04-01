import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
  NotFoundException,
} from '@nestjs/common';
import { JwtAuthGuard } from '../../../auth/api/guards/jwt-auth.guard';
import { CurrentUser } from '../../../auth/api/decorators/current-user.decorator';
import type { AuthenticatedUser } from '../../../auth/api/decorators/current-user.decorator';
import { ProjectService } from '../../application/services/project.service';
import { ProgressCalculationService } from '../../application/services/progress-calculation.service';
import { TemplateService } from '../../application/services/template.service';
import { CreateProjectDto } from '../../application/dto/create-project.dto';
import { UpdateProjectDto } from '../../application/dto/update-project.dto';
import { CreateProjectApiDto } from '../dto/create-project-api.dto';
import { UpdateProjectApiDto } from '../dto/update-project-api.dto';
import { ProjectListQueryDto } from '../dto/project-list-query.dto';
import { ProjectOwnershipGuard } from '../guards/project-ownership.guard';

@Controller('projects')
@UseGuards(JwtAuthGuard)
export class ProjectController {
  constructor(
    private readonly projectService: ProjectService,
    private readonly progressService: ProgressCalculationService,
    private readonly templateService: TemplateService,
  ) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async createProject(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateProjectApiDto,
  ) {
    const createProjectDto: CreateProjectDto = {
      name: dto.name,
      description: dto.description,
      color: dto.color,
      icon: dto.icon,
      settings: dto.settings,
    };

    const project = await this.projectService.create(user.id, createProjectDto);

    return project;
  }

  @Get()
  async getProjects(
    @CurrentUser() user: AuthenticatedUser,
    @Query() query: ProjectListQueryDto,
  ) {
    // Get all projects for the user
    const projects = await this.projectService.findByUserId(user.id);

    // Apply filters locally (since service returns all projects)
    let filteredProjects = projects;
    if (!query.includeArchived) {
      filteredProjects = projects.filter((p) => !p.isArchived);
    }

    // Apply sorting
    if (query.sortBy) {
      filteredProjects.sort((a, b) => {
        const field = query.sortBy as keyof typeof a;
        const aVal = a[field];
        const bVal = b[field];
        if (aVal === null || aVal === undefined) return 1;
        if (bVal === null || bVal === undefined) return -1;
        if (aVal < bVal) return -1;
        if (aVal > bVal) return 1;
        return 0;
      });
    }

    // Apply pagination
    const page = query.page || 1;
    const limit = query.limit || 20;
    const start = (page - 1) * limit;
    const paginatedProjects = filteredProjects.slice(start, start + limit);

    return {
      items: paginatedProjects,
      total: filteredProjects.length,
      page,
      limit,
    };
  }

  @Get(':id')
  @UseGuards(ProjectOwnershipGuard)
  async getProjectById(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
  ) {
    const project = await this.projectService.findById(id, user.id);

    if (!project) {
      throw new NotFoundException('Project not found');
    }

    return project;
  }

  @Put(':id')
  @UseGuards(ProjectOwnershipGuard)
  async updateProject(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body() dto: UpdateProjectApiDto,
  ) {
    const updateProjectDto: UpdateProjectDto = {
      name: dto.name,
      description: dto.description,
      color: dto.color,
      icon: dto.icon,
      settings: dto.settings,
    };

    const project = await this.projectService.update(
      id,
      user.id,
      updateProjectDto,
    );

    return project;
  }

  @Delete(':id')
  @UseGuards(ProjectOwnershipGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteProject(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
  ) {
    await this.projectService.delete(id, user.id);
  }

  @Get(':id/progress')
  @UseGuards(ProjectOwnershipGuard)
  async getProjectProgress(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
  ) {
    return await this.progressService.getTrendingData(id);
  }

  @Post('from-template/:templateId')
  @HttpCode(HttpStatus.CREATED)
  async createProjectFromTemplate(
    @CurrentUser() user: AuthenticatedUser,
    @Param('templateId') templateId: string,
    @Body() dto: CreateProjectApiDto,
  ) {
    const project = await this.templateService.createFromTemplate(
      user.id,
      templateId,
      dto.name,
    );

    return project;
  }
}
