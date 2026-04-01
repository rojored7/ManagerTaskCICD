import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

// Controllers
import { ProjectController } from './api/controllers/project.controller';
import { ProjectViewController } from './api/controllers/project-view.controller';
import { TemplateController } from './api/controllers/template.controller';

// Guards
import { ProjectOwnershipGuard } from './api/guards/project-ownership.guard';

// Application Services
import { ProjectService } from './application/services/project.service';
import { ProjectViewService } from './application/services/project-view.service';
import { TemplateService } from './application/services/template.service';
import { ProgressCalculationService } from './application/services/progress-calculation.service';

// Infrastructure - Entities
import { ProjectEntity } from './infrastructure/persistence/entities/project.entity';

// Infrastructure - Repositories
import { ProjectRepository } from './infrastructure/persistence/repositories/project.repository';

// Task Module (for task repository dependency)
import { TaskModule } from '../task/task.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([ProjectEntity]),
    TaskModule, // Import TaskModule to access ITaskRepository
  ],
  controllers: [ProjectController, ProjectViewController, TemplateController],
  providers: [
    // Application Services
    ProjectService,
    ProjectViewService,
    TemplateService,
    ProgressCalculationService,

    // Guards
    ProjectOwnershipGuard,

    // Repositories
    {
      provide: 'IProjectRepository',
      useClass: ProjectRepository,
    },
  ],
  exports: [
    'IProjectRepository',
    ProjectService,
    ProjectViewService,
    TemplateService,
    ProgressCalculationService,
  ],
})
export class ProjectModule {}
