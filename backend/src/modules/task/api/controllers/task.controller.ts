import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Patch,
  Body,
  Param,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { JwtAuthGuard } from '../../../auth/api/guards/jwt-auth.guard';
import { CurrentUser } from '../../../auth/api/decorators/current-user.decorator';
import { TaskService } from '../../application/services/task.service';
import { CreateTaskDto } from '../../application/dto/create-task.dto';
import { UpdateTaskDto } from '../../application/dto/update-task.dto';
import { TaskFiltersDto } from '../../application/dto/task-filters.dto';
import { CreateTaskApiDto } from '../dto/create-task-api.dto';
import { UpdateTaskApiDto } from '../dto/update-task-api.dto';
import { TaskQueryDto } from '../dto/task-query.dto';
import { TaskResponseDto } from '../dto/task-response.dto';
import { TaskOwnershipGuard } from '../guards/task-ownership.guard';
import type { AuthenticatedUser } from '../../../auth/api/decorators/current-user.decorator';

@Controller('tasks')
@UseGuards(JwtAuthGuard)
export class TaskController {
  constructor(private readonly taskService: TaskService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async createTask(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateTaskApiDto,
  ): Promise<TaskResponseDto> {
    const createTaskDto = new CreateTaskDto({
      title: dto.title,
      description: dto.description,
      userId: user.id,
      priority: dto.priority,
      dueDate: dto.dueDate ? new Date(dto.dueDate) : undefined,
      tags: dto.tags,
    });

    const result = await this.taskService.createTask(createTaskDto);

    if (result.isFailure) {
      throw new BadRequestException(result.error);
    }

    return TaskResponseDto.fromDomain(result.getValue());
  }

  @Get()
  async getTasks(
    @CurrentUser() user: AuthenticatedUser,
    @Query() query: TaskQueryDto,
  ): Promise<TaskResponseDto[]> {
    const filters = new TaskFiltersDto({
      status: query.status as any,
      priority: query.priority as any,
      search: query.search,
      tags: query.tags,
      dueDateFrom: query.dueDateFrom ? new Date(query.dueDateFrom) : undefined,
      dueDateTo: query.dueDateTo ? new Date(query.dueDateTo) : undefined,
    });

    const result = await this.taskService.getTasks(user.id, filters);

    if (result.isFailure) {
      throw new BadRequestException(result.error);
    }

    return result.getValue().map(TaskResponseDto.fromDomain);
  }

  @Get(':id')
  @UseGuards(TaskOwnershipGuard)
  async getTaskById(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
  ): Promise<TaskResponseDto> {
    const result = await this.taskService.getTaskById(id, user.id);

    if (result.isFailure) {
      throw new NotFoundException(result.error);
    }

    return TaskResponseDto.fromDomain(result.getValue());
  }

  @Put(':id')
  @UseGuards(TaskOwnershipGuard)
  async updateTask(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body() dto: UpdateTaskApiDto,
  ): Promise<TaskResponseDto> {
    const updateTaskDto = new UpdateTaskDto({
      title: dto.title,
      description: dto.description,
      priority: dto.priority as any,
      dueDate: dto.dueDate ? new Date(dto.dueDate) : undefined,
    });

    const result = await this.taskService.updateTask(
      id,
      user.id,
      updateTaskDto,
    );

    if (result.isFailure) {
      throw new BadRequestException(result.error);
    }

    return TaskResponseDto.fromDomain(result.getValue());
  }

  @Patch(':id/status')
  @UseGuards(TaskOwnershipGuard)
  async changeStatus(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body('status') status: string,
  ): Promise<TaskResponseDto> {
    const result = await this.taskService.changeStatus(id, user.id, status);

    if (result.isFailure) {
      throw new BadRequestException(result.error);
    }

    return TaskResponseDto.fromDomain(result.getValue());
  }

  @Post(':id/tags')
  @UseGuards(TaskOwnershipGuard)
  async addTag(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body('tag') tag: string,
  ): Promise<TaskResponseDto> {
    const result = await this.taskService.addTag(id, user.id, tag);

    if (result.isFailure) {
      throw new BadRequestException(result.error);
    }

    return TaskResponseDto.fromDomain(result.getValue());
  }

  @Delete(':id/tags/:tag')
  @UseGuards(TaskOwnershipGuard)
  async removeTag(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Param('tag') tag: string,
  ): Promise<TaskResponseDto> {
    const result = await this.taskService.removeTag(id, user.id, tag);

    if (result.isFailure) {
      throw new BadRequestException(result.error);
    }

    return TaskResponseDto.fromDomain(result.getValue());
  }

  @Delete(':id')
  @UseGuards(TaskOwnershipGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteTask(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
  ): Promise<void> {
    const result = await this.taskService.deleteTask(id, user.id);

    if (result.isFailure) {
      throw new BadRequestException(result.error);
    }
  }
}
