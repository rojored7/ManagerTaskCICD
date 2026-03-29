import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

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

@Module({
  imports: [TypeOrmModule.forFeature([TaskEntity])],
  controllers: [],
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
  ],
  exports: [TaskService, 'ITaskRepository'],
})
export class TaskModule {}
