/**
 * Project Module Integration Tests
 * Sprint 3 - Phase 5: Integration Testing
 *
 * Tests all Project Management endpoints with real database
 * Coverage: ProjectController, ProjectViewController, TemplateController
 */

import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import request from 'supertest';
import { DataSource } from 'typeorm';

// Import entities
import { UserEntity } from '../../src/modules/user/infrastructure/persistence/entities/user.entity';
import { ProjectEntity } from '../../src/modules/project/infrastructure/persistence/entities/project.entity';
import { TaskEntity } from '../../src/modules/task/infrastructure/persistence/entities/task.entity';

// Import modules
import { AuthModule } from '../../src/modules/auth/auth.module';
import { UserModule } from '../../src/modules/user/user.module';
import { ProjectModule } from '../../src/modules/project/project.module';
import { TaskModule } from '../../src/modules/task/task.module';

describe('Project Integration Tests', () => {
  let app: INestApplication;
  let dataSource: DataSource;
  let authToken: string;
  let userId: string;
  let testProjectId: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [
        ConfigModule.forRoot({
          isGlobal: true,
          envFilePath: '.env.test',
        }),
        TypeOrmModule.forRootAsync({
          imports: [ConfigModule],
          inject: [ConfigService],
          useFactory: async (configService: ConfigService) => ({
            type: 'postgres',
            host: configService.get('DB_HOST', 'localhost'),
            port: configService.get('DB_PORT', 5434),
            username: configService.get('DB_USER', 'taskmanager_user'),
            password: configService.get(
              'DB_PASSWORD',
              'taskmanager_dev_password_2024',
            ),
            database: configService.get('DB_NAME', 'taskmanager_test'),
            entities: [UserEntity, ProjectEntity, TaskEntity],
            synchronize: true,
            logging: false,
          }),
        }),
        AuthModule,
        UserModule,
        ProjectModule,
        TaskModule,
      ],
    }).compile();

    app = moduleFixture.createNestApplication();

    // Add global validation pipe (same as production)
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );

    // Set global prefix
    app.setGlobalPrefix('api');

    await app.init();

    // Get database connection
    dataSource = moduleFixture.get(DataSource);
  });

  afterAll(async () => {
    await dataSource.destroy();
    await app.close();
  });

  beforeEach(async () => {
    // Clean up database before each test
    try {
      await dataSource.query('DELETE FROM tasks WHERE 1=1');
      await dataSource.query('DELETE FROM projects WHERE 1=1');
      await dataSource.query('DELETE FROM users WHERE 1=1');
    } catch (error) {
      console.log('Cleanup warning:', error.message);
    }

    // Create test user and get auth token
    const registerResponse = await request(app.getHttpServer())
      .post('/api/auth/register')
      .send({
        email: 'testuser@example.com',
        password: 'Test1234!',
        name: 'Test User',
      })
      .expect(201);

    userId = registerResponse.body.id;

    // Login to get auth token
    const loginResponse = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({
        email: 'testuser@example.com',
        password: 'Test1234!',
      })
      .expect(200);

    authToken = loginResponse.body.accessToken;
  });

  // ========================================
  // PROJECT CRUD OPERATIONS TESTS (8 tests)
  // ========================================

  describe('POST /api/projects - Create Project', () => {
    it('should create a project with valid data', async () => {
      const projectData = {
        name: 'Test Project',
        description: 'A test project description',
        color: '#FF5733',
        icon: 'folder',
        settings: {
          defaultView: 'kanban',
          sortOrder: 'priority',
          groupBy: 'status',
          showCompletedTasks: true,
          showSubtasks: false,
          theme: 'light',
        },
      };

      const response = await request(app.getHttpServer())
        .post('/api/projects')
        .set('Authorization', `Bearer ${authToken}`)
        .send(projectData)
        .expect(201);

      expect(response.body).toMatchObject({
        id: expect.any(String),
        name: projectData.name,
        description: projectData.description,
        color: projectData.color,
        icon: projectData.icon,
        isArchived: false,
        userId: userId,
      });
      expect(response.body.settings).toMatchObject(projectData.settings);

      // Verify in database
      const projectRepository = dataSource.getRepository(ProjectEntity);
      const savedProject = await projectRepository.findOne({
        where: { id: response.body.id },
      });

      expect(savedProject).toBeDefined();
      expect(savedProject?.name).toBe(projectData.name);
      expect(savedProject?.userId).toBe(userId);

      // Save for later tests
      testProjectId = response.body.id;
    });

    it('should reject invalid project name (too short)', async () => {
      const projectData = {
        name: 'AB', // Too short (minimum 3 characters)
        description: 'Test description',
      };

      const response = await request(app.getHttpServer())
        .post('/api/projects')
        .set('Authorization', `Bearer ${authToken}`)
        .send(projectData)
        .expect(400);

      expect(response.body.message).toEqual(
        expect.arrayContaining([
          expect.stringContaining('name must be at least 3 characters'),
        ]),
      );
    });

    it('should reject project creation without authentication', async () => {
      const projectData = {
        name: 'Test Project',
      };

      await request(app.getHttpServer())
        .post('/api/projects')
        .send(projectData)
        .expect(401);
    });
  });

  describe('GET /api/projects - List Projects', () => {
    beforeEach(async () => {
      // Create multiple test projects
      await request(app.getHttpServer())
        .post('/api/projects')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ name: 'Project Alpha', description: 'First project' })
        .expect(201);

      await request(app.getHttpServer())
        .post('/api/projects')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ name: 'Project Beta', description: 'Second project' })
        .expect(201);

      await request(app.getHttpServer())
        .post('/api/projects')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ name: 'Project Gamma', description: 'Third project' })
        .expect(201);
    });

    it('should list user projects with pagination', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/projects')
        .set('Authorization', `Bearer ${authToken}`)
        .query({ page: 1, limit: 2 })
        .expect(200);

      expect(response.body).toHaveProperty('items');
      expect(response.body).toHaveProperty('total');
      expect(response.body).toHaveProperty('page');
      expect(response.body).toHaveProperty('limit');

      expect(response.body.items).toHaveLength(2);
      expect(response.body.total).toBeGreaterThanOrEqual(3);
      expect(response.body.page).toBe(1);
      expect(response.body.limit).toBe(2);
    });

    it('should not show archived projects by default', async () => {
      // Create and archive a project
      const createResponse = await request(app.getHttpServer())
        .post('/api/projects')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ name: 'Archived Project' })
        .expect(201);

      // Archive the project by updating it
      const projectRepository = dataSource.getRepository(ProjectEntity);
      await projectRepository.update(createResponse.body.id, {
        isArchived: true,
      });

      // Get projects list (should not include archived)
      const response = await request(app.getHttpServer())
        .get('/api/projects')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      const archivedProject = response.body.items.find(
        (p: any) => p.name === 'Archived Project',
      );

      expect(archivedProject).toBeUndefined();
    });
  });

  describe('GET /api/projects/:id - Get Project By ID', () => {
    beforeEach(async () => {
      const response = await request(app.getHttpServer())
        .post('/api/projects')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ name: 'Test Project', description: 'Test description' })
        .expect(201);

      testProjectId = response.body.id;
    });

    it('should get project by ID', async () => {
      const response = await request(app.getHttpServer())
        .get(`/api/projects/${testProjectId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body).toMatchObject({
        id: testProjectId,
        name: 'Test Project',
        description: 'Test description',
        userId: userId,
      });
    });

    it('should return 404 for non-existent project', async () => {
      const fakeId = '00000000-0000-0000-0000-000000000000';

      await request(app.getHttpServer())
        .get(`/api/projects/${fakeId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(404);
    });
  });

  describe('PUT /api/projects/:id - Update Project', () => {
    beforeEach(async () => {
      const response = await request(app.getHttpServer())
        .post('/api/projects')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ name: 'Original Name', description: 'Original description' })
        .expect(201);

      testProjectId = response.body.id;
    });

    it('should update project successfully', async () => {
      const updateData = {
        name: 'Updated Name',
        description: 'Updated description',
        color: '#00FF00',
      };

      const response = await request(app.getHttpServer())
        .put(`/api/projects/${testProjectId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send(updateData)
        .expect(200);

      expect(response.body).toMatchObject({
        id: testProjectId,
        name: updateData.name,
        description: updateData.description,
        color: updateData.color,
      });

      // Verify in database
      const projectRepository = dataSource.getRepository(ProjectEntity);
      const updatedProject = await projectRepository.findOne({
        where: { id: testProjectId },
      });

      expect(updatedProject?.name).toBe(updateData.name);
      expect(updatedProject?.description).toBe(updateData.description);
    });

    it('should prevent unauthorized user from updating project', async () => {
      // Create another user
      await request(app.getHttpServer())
        .post('/api/auth/register')
        .send({
          email: 'otheruser@example.com',
          password: 'Test1234!',
          name: 'Other User',
        })
        .expect(201);

      // Login as other user
      const loginResponse = await request(app.getHttpServer())
        .post('/api/auth/login')
        .send({
          email: 'otheruser@example.com',
          password: 'Test1234!',
        })
        .expect(200);

      const otherUserToken = loginResponse.body.accessToken;

      // Try to update original user's project
      await request(app.getHttpServer())
        .put(`/api/projects/${testProjectId}`)
        .set('Authorization', `Bearer ${otherUserToken}`)
        .send({ name: 'Hacked Name' })
        .expect(403);
    });
  });

  describe('DELETE /api/projects/:id - Delete Project', () => {
    beforeEach(async () => {
      const response = await request(app.getHttpServer())
        .post('/api/projects')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ name: 'Project to Delete' })
        .expect(201);

      testProjectId = response.body.id;
    });

    it('should delete project successfully', async () => {
      await request(app.getHttpServer())
        .delete(`/api/projects/${testProjectId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(204);

      // Verify deletion in database
      const projectRepository = dataSource.getRepository(ProjectEntity);
      const deletedProject = await projectRepository.findOne({
        where: { id: testProjectId },
      });

      expect(deletedProject).toBeNull();
    });

    it('should prevent unauthorized user from deleting project', async () => {
      // Create another user
      await request(app.getHttpServer())
        .post('/api/auth/register')
        .send({
          email: 'otheruser@example.com',
          password: 'Test1234!',
          name: 'Other User',
        })
        .expect(201);

      // Login as other user
      const loginResponse = await request(app.getHttpServer())
        .post('/api/auth/login')
        .send({
          email: 'otheruser@example.com',
          password: 'Test1234!',
        })
        .expect(200);

      const otherUserToken = loginResponse.body.accessToken;

      // Try to delete original user's project
      await request(app.getHttpServer())
        .delete(`/api/projects/${testProjectId}`)
        .set('Authorization', `Bearer ${otherUserToken}`)
        .expect(403);

      // Verify project still exists
      const projectRepository = dataSource.getRepository(ProjectEntity);
      const project = await projectRepository.findOne({
        where: { id: testProjectId },
      });

      expect(project).toBeDefined();
    });
  });

  // ========================================
  // PROJECT VIEWS TESTS (6 tests)
  // ========================================

  describe('Project Views', () => {
    beforeEach(async () => {
      // Create a test project
      const projectResponse = await request(app.getHttpServer())
        .post('/api/projects')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: 'View Test Project',
          description: 'Project for testing views',
        })
        .expect(201);

      testProjectId = projectResponse.body.id;

      // Create some tasks for the project
      const taskRepository = dataSource.getRepository(TaskEntity);
      await taskRepository.save([
        {
          id: '11111111-1111-1111-1111-111111111111',
          title: 'Task 1 - TODO',
          description: 'First task',
          userId: userId,
          status: 'TODO',
          priority: 'HIGH',
          tags: '',
          dueDate: new Date('2025-12-31'),
        },
        {
          id: '22222222-2222-2222-2222-222222222222',
          title: 'Task 2 - IN_PROGRESS',
          description: 'Second task',
          userId: userId,
          status: 'IN_PROGRESS',
          priority: 'MEDIUM',
          tags: '',
          dueDate: new Date('2025-11-30'),
        },
        {
          id: '33333333-3333-3333-3333-333333333333',
          title: 'Task 3 - DONE',
          description: 'Third task',
          userId: userId,
          status: 'DONE',
          priority: 'LOW',
          tags: '',
          dueDate: new Date('2025-10-31'),
        },
      ]);
    });

    describe('GET /api/projects/:id/views/kanban', () => {
      it('should get kanban view with grouped tasks', async () => {
        const response = await request(app.getHttpServer())
          .get(`/api/projects/${testProjectId}/views/kanban`)
          .set('Authorization', `Bearer ${authToken}`)
          .expect(200);

        expect(response.body).toHaveProperty('columns');
        expect(response.body.columns).toBeInstanceOf(Array);

        // Should have columns for each status
        const todoColumn = response.body.columns.find(
          (col: any) => col.status === 'TODO',
        );
        const inProgressColumn = response.body.columns.find(
          (col: any) => col.status === 'IN_PROGRESS',
        );
        const doneColumn = response.body.columns.find(
          (col: any) => col.status === 'DONE',
        );

        expect(todoColumn).toBeDefined();
        expect(inProgressColumn).toBeDefined();
        expect(doneColumn).toBeDefined();

        // Verify tasks are in correct columns
        expect(todoColumn.tasks).toHaveLength(1);
        expect(todoColumn.tasks[0].title).toBe('Task 1 - TODO');

        expect(inProgressColumn.tasks).toHaveLength(1);
        expect(inProgressColumn.tasks[0].title).toBe('Task 2 - IN_PROGRESS');

        expect(doneColumn.tasks).toHaveLength(1);
        expect(doneColumn.tasks[0].title).toBe('Task 3 - DONE');
      });

      it('should filter kanban view by status', async () => {
        const response = await request(app.getHttpServer())
          .get(`/api/projects/${testProjectId}/views/kanban`)
          .set('Authorization', `Bearer ${authToken}`)
          .query({ status: 'TODO' })
          .expect(200);

        expect(response.body).toHaveProperty('columns');

        // Should only have TODO column with tasks
        const columns = response.body.columns;
        const todoColumn = columns.find((col: any) => col.status === 'TODO');

        expect(todoColumn).toBeDefined();
        expect(todoColumn.tasks).toHaveLength(1);
      });
    });

    describe('GET /api/projects/:id/views/list', () => {
      it('should get list view with all tasks', async () => {
        const response = await request(app.getHttpServer())
          .get(`/api/projects/${testProjectId}/views/list`)
          .set('Authorization', `Bearer ${authToken}`)
          .expect(200);

        expect(response.body).toHaveProperty('tasks');
        expect(response.body.tasks).toBeInstanceOf(Array);
        expect(response.body.tasks.length).toBeGreaterThanOrEqual(3);

        // Verify tasks contain expected fields
        const task = response.body.tasks[0];
        expect(task).toHaveProperty('id');
        expect(task).toHaveProperty('title');
        expect(task).toHaveProperty('status');
        expect(task).toHaveProperty('priority');
      });

      it('should sort list view tasks', async () => {
        const response = await request(app.getHttpServer())
          .get(`/api/projects/${testProjectId}/views/list`)
          .set('Authorization', `Bearer ${authToken}`)
          .query({ sortBy: 'priority', sortOrder: 'desc' })
          .expect(200);

        expect(response.body).toHaveProperty('tasks');
        expect(response.body.tasks.length).toBeGreaterThanOrEqual(3);

        // Verify sorting: HIGH -> MEDIUM -> LOW
        const priorities = response.body.tasks.map((t: any) => t.priority);
        expect(priorities[0]).toBe('HIGH');
        expect(priorities[1]).toBe('MEDIUM');
        expect(priorities[2]).toBe('LOW');
      });
    });

    describe('GET /api/projects/:id/views/calendar', () => {
      it('should get calendar view with tasks by date', async () => {
        const response = await request(app.getHttpServer())
          .get(`/api/projects/${testProjectId}/views/calendar`)
          .set('Authorization', `Bearer ${authToken}`)
          .expect(200);

        expect(response.body).toHaveProperty('events');
        expect(response.body.events).toBeInstanceOf(Array);
        expect(response.body.events.length).toBeGreaterThanOrEqual(3);

        // Verify each event has date and task info
        const event = response.body.events[0];
        expect(event).toHaveProperty('id');
        expect(event).toHaveProperty('title');
        expect(event).toHaveProperty('date');
        expect(event).toHaveProperty('status');
      });
    });

    describe('PUT /api/projects/:id/views/preferences', () => {
      it('should update view preferences', async () => {
        const preferencesData = {
          defaultView: 'list',
          sortOrder: 'dueDate',
          groupBy: 'priority',
          showCompletedTasks: false,
        };

        const response = await request(app.getHttpServer())
          .put(`/api/projects/${testProjectId}/views/preferences`)
          .set('Authorization', `Bearer ${authToken}`)
          .send(preferencesData)
          .expect(200);

        expect(response.body).toMatchObject({
          id: testProjectId,
        });

        // Verify preferences were saved
        const projectRepository = dataSource.getRepository(ProjectEntity);
        const project = await projectRepository.findOne({
          where: { id: testProjectId },
        });

        expect(project?.settings).toMatchObject(preferencesData);
      });
    });
  });

  // ========================================
  // TEMPLATES TESTS (4 tests)
  // ========================================

  describe('Templates', () => {
    describe('GET /api/projects/templates', () => {
      it('should list available templates', async () => {
        const response = await request(app.getHttpServer())
          .get('/api/projects/templates')
          .set('Authorization', `Bearer ${authToken}`)
          .expect(200);

        expect(response.body).toBeInstanceOf(Array);
        expect(response.body.length).toBeGreaterThan(0);

        // Verify template structure
        const template = response.body[0];
        expect(template).toHaveProperty('id');
        expect(template).toHaveProperty('name');
        expect(template).toHaveProperty('description');
        expect(template).toHaveProperty('icon');
        expect(template).toHaveProperty('color');
        expect(template).toHaveProperty('tasks');
      });
    });

    describe('GET /api/projects/templates/:name', () => {
      it('should get specific template by name', async () => {
        // First, get all templates to find a valid name
        const listResponse = await request(app.getHttpServer())
          .get('/api/projects/templates')
          .set('Authorization', `Bearer ${authToken}`)
          .expect(200);

        const templateName = listResponse.body[0].name;

        // Get specific template
        const response = await request(app.getHttpServer())
          .get(`/api/projects/templates/${templateName}`)
          .set('Authorization', `Bearer ${authToken}`)
          .expect(200);

        expect(response.body).toHaveProperty('name', templateName);
        expect(response.body).toHaveProperty('description');
        expect(response.body).toHaveProperty('tasks');
      });

      it('should return 404 for non-existent template', async () => {
        await request(app.getHttpServer())
          .get('/api/projects/templates/nonexistent-template')
          .set('Authorization', `Bearer ${authToken}`)
          .expect(404);
      });
    });

    describe('POST /api/projects/from-template/:templateId', () => {
      it('should create project from template', async () => {
        // Get available templates
        const templatesResponse = await request(app.getHttpServer())
          .get('/api/projects/templates')
          .set('Authorization', `Bearer ${authToken}`)
          .expect(200);

        const templateId = templatesResponse.body[0].id;

        // Create project from template
        const response = await request(app.getHttpServer())
          .post(`/api/projects/from-template/${templateId}`)
          .set('Authorization', `Bearer ${authToken}`)
          .send({ name: 'My Project from Template' })
          .expect(201);

        expect(response.body).toMatchObject({
          id: expect.any(String),
          name: 'My Project from Template',
          userId: userId,
        });

        // Verify project was created in database
        const projectRepository = dataSource.getRepository(ProjectEntity);
        const project = await projectRepository.findOne({
          where: { id: response.body.id },
        });

        expect(project).toBeDefined();
        expect(project?.name).toBe('My Project from Template');

        // Verify tasks were created
        const taskRepository = dataSource.getRepository(TaskEntity);
        const tasks = await taskRepository.find({
          where: { userId: userId },
        });

        expect(tasks.length).toBeGreaterThan(0);
      });
    });
  });

  // ========================================
  // PROGRESS TRACKING TESTS (3 tests)
  // ========================================

  describe('Progress Tracking', () => {
    beforeEach(async () => {
      // Create a test project
      const projectResponse = await request(app.getHttpServer())
        .post('/api/projects')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: 'Progress Test Project',
          description: 'Project for testing progress',
        })
        .expect(201);

      testProjectId = projectResponse.body.id;
    });

    describe('GET /api/projects/:id/progress', () => {
      it('should get progress data for project', async () => {
        const response = await request(app.getHttpServer())
          .get(`/api/projects/${testProjectId}/progress`)
          .set('Authorization', `Bearer ${authToken}`)
          .expect(200);

        expect(response.body).toHaveProperty('totalTasks');
        expect(response.body).toHaveProperty('completedTasks');
        expect(response.body).toHaveProperty('inProgressTasks');
        expect(response.body).toHaveProperty('todoTasks');
        expect(response.body).toHaveProperty('completionPercentage');
        expect(response.body).toHaveProperty('trend');
      });

      it('should update progress when tasks change status', async () => {
        // Create tasks with different statuses
        const taskRepository = dataSource.getRepository(TaskEntity);
        await taskRepository.save([
          {
            id: '44444444-4444-4444-4444-444444444444',
            title: 'Progress Task 1',
            userId: userId,
            status: 'TODO',
            priority: 'MEDIUM',
            tags: '',
          },
          {
            id: '55555555-5555-5555-5555-555555555555',
            title: 'Progress Task 2',
            userId: userId,
            status: 'TODO',
            priority: 'MEDIUM',
            tags: '',
          },
        ]);

        // Get initial progress
        const initialResponse = await request(app.getHttpServer())
          .get(`/api/projects/${testProjectId}/progress`)
          .set('Authorization', `Bearer ${authToken}`)
          .expect(200);

        expect(initialResponse.body.todoTasks).toBe(2);
        expect(initialResponse.body.completedTasks).toBe(0);
        expect(initialResponse.body.completionPercentage).toBe(0);

        // Change one task to DONE
        await taskRepository.update('44444444-4444-4444-4444-444444444444', {
          status: 'DONE',
        });

        // Get updated progress
        const updatedResponse = await request(app.getHttpServer())
          .get(`/api/projects/${testProjectId}/progress`)
          .set('Authorization', `Bearer ${authToken}`)
          .expect(200);

        expect(updatedResponse.body.todoTasks).toBe(1);
        expect(updatedResponse.body.completedTasks).toBe(1);
        expect(updatedResponse.body.completionPercentage).toBe(50);
      });

      it('should calculate progress correctly with multiple tasks', async () => {
        // Create 10 tasks: 2 TODO, 3 IN_PROGRESS, 5 DONE
        const taskRepository = dataSource.getRepository(TaskEntity);
        const tasks = [];

        for (let i = 1; i <= 10; i++) {
          let status = 'DONE';
          if (i <= 2) status = 'TODO';
          else if (i <= 5) status = 'IN_PROGRESS';

          tasks.push({
            id: `${i.toString().padStart(8, '0')}-0000-0000-0000-000000000000`,
            title: `Task ${i}`,
            userId: userId,
            status,
            priority: 'MEDIUM',
            tags: '',
          });
        }

        await taskRepository.save(tasks);

        // Get progress
        const response = await request(app.getHttpServer())
          .get(`/api/projects/${testProjectId}/progress`)
          .set('Authorization', `Bearer ${authToken}`)
          .expect(200);

        expect(response.body.totalTasks).toBe(10);
        expect(response.body.todoTasks).toBe(2);
        expect(response.body.inProgressTasks).toBe(3);
        expect(response.body.completedTasks).toBe(5);
        expect(response.body.completionPercentage).toBe(50); // 5 out of 10
      });
    });
  });

  // ========================================
  // CROSS-FEATURE INTEGRATION TESTS (4+ tests)
  // ========================================

  describe('Cross-Feature Integration', () => {
    it('should create project → add tasks → get kanban view with tasks', async () => {
      // Step 1: Create project
      const projectResponse = await request(app.getHttpServer())
        .post('/api/projects')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: 'Integration Test Project',
          description: 'Full workflow test',
        })
        .expect(201);

      const projectId = projectResponse.body.id;

      // Step 2: Add tasks
      const taskRepository = dataSource.getRepository(TaskEntity);
      await taskRepository.save([
        {
          id: '66666666-6666-6666-6666-666666666666',
          title: 'Integration Task 1',
          userId: userId,
          status: 'TODO',
          priority: 'HIGH',
          tags: '',
        },
        {
          id: '77777777-7777-7777-7777-777777777777',
          title: 'Integration Task 2',
          userId: userId,
          status: 'IN_PROGRESS',
          priority: 'MEDIUM',
          tags: '',
        },
      ]);

      // Step 3: Get kanban view
      const kanbanResponse = await request(app.getHttpServer())
        .get(`/api/projects/${projectId}/views/kanban`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(kanbanResponse.body.columns).toBeDefined();

      const todoColumn = kanbanResponse.body.columns.find(
        (col: any) => col.status === 'TODO',
      );
      const inProgressColumn = kanbanResponse.body.columns.find(
        (col: any) => col.status === 'IN_PROGRESS',
      );

      expect(todoColumn.tasks).toHaveLength(1);
      expect(todoColumn.tasks[0].title).toBe('Integration Task 1');

      expect(inProgressColumn.tasks).toHaveLength(1);
      expect(inProgressColumn.tasks[0].title).toBe('Integration Task 2');
    });

    it('should create project → update preferences → view reflects changes', async () => {
      // Step 1: Create project with default settings
      const projectResponse = await request(app.getHttpServer())
        .post('/api/projects')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: 'Preferences Test Project',
          settings: {
            defaultView: 'kanban',
            showCompletedTasks: true,
          },
        })
        .expect(201);

      const projectId = projectResponse.body.id;

      // Verify initial settings
      expect(projectResponse.body.settings.defaultView).toBe('kanban');
      expect(projectResponse.body.settings.showCompletedTasks).toBe(true);

      // Step 2: Update preferences
      await request(app.getHttpServer())
        .put(`/api/projects/${projectId}/views/preferences`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          defaultView: 'list',
          showCompletedTasks: false,
          sortOrder: 'priority',
        })
        .expect(200);

      // Step 3: Get project and verify changes
      const getResponse = await request(app.getHttpServer())
        .get(`/api/projects/${projectId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(getResponse.body.settings.defaultView).toBe('list');
      expect(getResponse.body.settings.showCompletedTasks).toBe(false);
      expect(getResponse.body.settings.sortOrder).toBe('priority');
    });

    it('should delete project → associated tasks remain but orphaned', async () => {
      // Step 1: Create project
      const projectResponse = await request(app.getHttpServer())
        .post('/api/projects')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ name: 'Project to Delete' })
        .expect(201);

      const projectId = projectResponse.body.id;

      // Step 2: Create tasks
      const taskRepository = dataSource.getRepository(TaskEntity);
      await taskRepository.save({
        id: '88888888-8888-8888-8888-888888888888',
        title: 'Task in deleted project',
        userId: userId,
        status: 'TODO',
        priority: 'MEDIUM',
        tags: '',
      });

      // Step 3: Delete project
      await request(app.getHttpServer())
        .delete(`/api/projects/${projectId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(204);

      // Step 4: Verify project is deleted
      const projectRepository = dataSource.getRepository(ProjectEntity);
      const deletedProject = await projectRepository.findOne({
        where: { id: projectId },
      });

      expect(deletedProject).toBeNull();

      // Step 5: Verify tasks still exist (orphaned)
      const tasks = await taskRepository.find({
        where: { userId: userId },
      });

      expect(tasks.length).toBeGreaterThanOrEqual(1);
      const orphanedTask = tasks.find(
        (t) => t.id === '88888888-8888-8888-8888-888888888888',
      );
      expect(orphanedTask).toBeDefined();
    });

    it('should archive project → not shown in default list but accessible by ID', async () => {
      // Step 1: Create project
      const projectResponse = await request(app.getHttpServer())
        .post('/api/projects')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ name: 'Project to Archive' })
        .expect(201);

      const projectId = projectResponse.body.id;

      // Step 2: Archive project
      const projectRepository = dataSource.getRepository(ProjectEntity);
      await projectRepository.update(projectId, { isArchived: true });

      // Step 3: Get projects list (default: excludes archived)
      const listResponse = await request(app.getHttpServer())
        .get('/api/projects')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      const archivedInList = listResponse.body.items.find(
        (p: any) => p.id === projectId,
      );

      expect(archivedInList).toBeUndefined();

      // Step 4: Get project by ID (should still work)
      const getResponse = await request(app.getHttpServer())
        .get(`/api/projects/${projectId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(getResponse.body.id).toBe(projectId);
      expect(getResponse.body.isArchived).toBe(true);

      // Step 5: Get projects list with includeArchived=true
      const listWithArchivedResponse = await request(app.getHttpServer())
        .get('/api/projects')
        .set('Authorization', `Bearer ${authToken}`)
        .query({ includeArchived: true })
        .expect(200);

      const archivedInIncludedList = listWithArchivedResponse.body.items.find(
        (p: any) => p.id === projectId,
      );

      expect(archivedInIncludedList).toBeDefined();
    });
  });
});
