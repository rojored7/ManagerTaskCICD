import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';

// Infrastructure
import { TaskEntity } from './infrastructure/persistence/entities/task.entity';
import { TaskRepository } from './infrastructure/persistence/repositories/task.repository';

// Application
import { TaskService } from './application/services/task.service';
import { CreateTaskUseCase } from './application/use-cases/create-task.use-case';
import { UpdateTaskUseCase } from './application/use-cases/update-task.use-case';
import { DeleteTaskUseCase } from './application/use-cases/delete-task.use-case';
import { GetTasksUseCase } from './application/use-cases/get-tasks.use-case';
import { ChangeTaskStatusUseCase } from './application/use-cases/change-task-status.use-case';

// API
import { TaskController } from './api/controllers/task.controller';
import { TaskOwnershipGuard } from './api/guards/task-ownership.guard';

@Module({
  imports: [
    TypeOrmModule.forFeature([TaskEntity]),
    AuthModule, // For JwtAuthGuard
  ],
  controllers: [TaskController],
  providers: [
    // Repository
    {
      provide: 'ITaskRepository',
      useClass: TaskRepository,
    },
    TaskRepository,

    // Use Cases
    CreateTaskUseCase,
    UpdateTaskUseCase,
    DeleteTaskUseCase,
    GetTasksUseCase,
    ChangeTaskStatusUseCase,

    // Service
    TaskService,

    // Guards
    TaskOwnershipGuard,
  ],
  exports: [TaskService, 'ITaskRepository', TaskOwnershipGuard],
})
export class TaskModule {}
