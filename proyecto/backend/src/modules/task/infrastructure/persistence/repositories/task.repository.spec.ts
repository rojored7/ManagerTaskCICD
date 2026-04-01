import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder } from 'typeorm';
import { TaskRepository } from './task.repository';
import { TaskEntity } from '../entities/task.entity';
import {
  Task,
  TaskStatus,
  TaskPriority,
} from '../../../domain/entities/task.entity';
import { TaskFilters } from '../../../application/ports/task.repository.interface';

describe('TaskRepository', () => {
  let repository: TaskRepository;
  let mockTypeOrmRepo: jest.Mocked<Repository<TaskEntity>>;
  let mockQueryBuilder: jest.Mocked<SelectQueryBuilder<TaskEntity>>;

  beforeEach(async () => {
    // Create mock query builder
    mockQueryBuilder = {
      where: jest.fn().mockReturnThis(),
      andWhere: jest.fn().mockReturnThis(),
      setParameter: jest.fn().mockReturnThis(),
      orderBy: jest.fn().mockReturnThis(),
      getMany: jest.fn(),
    } as any;

    // Create mock TypeORM repository
    mockTypeOrmRepo = {
      findOne: jest.fn(),
      save: jest.fn(),
      delete: jest.fn(),
      count: jest.fn(),
      createQueryBuilder: jest.fn().mockReturnValue(mockQueryBuilder),
    } as any;

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TaskRepository,
        {
          provide: getRepositoryToken(TaskEntity),
          useValue: mockTypeOrmRepo,
        },
      ],
    }).compile();

    repository = module.get<TaskRepository>(TaskRepository);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('findById', () => {
    it('should return task when found', async () => {
      // Arrange
      const entity = new TaskEntity();
      entity.id = 'task-123';
      entity.title = 'Test Task';
      entity.description = 'Test description';
      entity.userId = 'user-123';
      entity.status = 'TODO';
      entity.priority = 'MEDIUM';
      entity.dueDate = new Date('2024-12-31');
      entity.tags = 'tag1,tag2';
      entity.createdAt = new Date();
      entity.updatedAt = new Date();

      mockTypeOrmRepo.findOne.mockResolvedValue(entity);

      // Act
      const result = await repository.findById('task-123');

      // Assert
      expect(mockTypeOrmRepo.findOne).toHaveBeenCalledWith({
        where: { id: 'task-123' },
      });
      expect(result).toBeDefined();
      expect(result?.id).toBe('task-123');
      expect(result?.title).toBe('Test Task');
      expect(result?.status).toBe(TaskStatus.TODO);
    });

    it('should return null when task not found', async () => {
      // Arrange
      mockTypeOrmRepo.findOne.mockResolvedValue(null);

      // Act
      const result = await repository.findById('non-existent');

      // Assert
      expect(mockTypeOrmRepo.findOne).toHaveBeenCalledWith({
        where: { id: 'non-existent' },
      });
      expect(result).toBeNull();
    });
  });

  describe('findByUserId', () => {
    it('should return tasks for a user without filters', async () => {
      // Arrange
      const entities: TaskEntity[] = [
        createTaskEntity('task-1', 'Task 1', 'user-123', 'TODO'),
        createTaskEntity('task-2', 'Task 2', 'user-123', 'IN_PROGRESS'),
      ];

      mockQueryBuilder.getMany.mockResolvedValue(entities);

      // Act
      const result = await repository.findByUserId('user-123');

      // Assert
      expect(mockTypeOrmRepo.createQueryBuilder).toHaveBeenCalledWith('task');
      expect(mockQueryBuilder.where).toHaveBeenCalledWith(
        'task.userId = :userId',
        { userId: 'user-123' },
      );
      expect(mockQueryBuilder.orderBy).toHaveBeenCalledWith(
        'task.createdAt',
        'DESC',
      );
      expect(result).toHaveLength(2);
      expect(result[0].id).toBe('task-1');
      expect(result[1].id).toBe('task-2');
    });

    it('should filter by status', async () => {
      // Arrange
      const entities: TaskEntity[] = [
        createTaskEntity('task-1', 'Task 1', 'user-123', 'TODO'),
      ];
      const filters: TaskFilters = { status: TaskStatus.TODO };

      mockQueryBuilder.getMany.mockResolvedValue(entities);

      // Act
      const result = await repository.findByUserId('user-123', filters);

      // Assert
      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        'task.status = :status',
        { status: 'TODO' },
      );
      expect(result).toHaveLength(1);
      expect(result[0].status).toBe(TaskStatus.TODO);
    });

    it('should filter by priority', async () => {
      // Arrange
      const entities: TaskEntity[] = [
        createTaskEntity('task-1', 'Urgent Task', 'user-123', 'TODO', 'URGENT'),
      ];
      const filters: TaskFilters = { priority: TaskPriority.URGENT };

      mockQueryBuilder.getMany.mockResolvedValue(entities);

      // Act
      const result = await repository.findByUserId('user-123', filters);

      // Assert
      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        'task.priority = :priority',
        { priority: 'URGENT' },
      );
      expect(result).toHaveLength(1);
      expect(result[0].priority).toBe(TaskPriority.URGENT);
    });

    it('should filter by search term in title and description', async () => {
      // Arrange
      const entities: TaskEntity[] = [
        createTaskEntity('task-1', 'Matching Task', 'user-123', 'TODO'),
      ];
      const filters: TaskFilters = { search: 'matching' };

      mockQueryBuilder.getMany.mockResolvedValue(entities);

      // Act
      const result = await repository.findByUserId('user-123', filters);

      // Assert
      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        '(task.title ILIKE :search OR task.description ILIKE :search)',
        { search: '%matching%' },
      );
      expect(result).toHaveLength(1);
    });

    it('should filter by tags', async () => {
      // Arrange
      const entity = createTaskEntity(
        'task-1',
        'Tagged Task',
        'user-123',
        'TODO',
      );
      entity.tags = 'backend,urgent,bug-fix';
      const entities: TaskEntity[] = [entity];
      const filters: TaskFilters = { tags: ['backend', 'urgent'] };

      mockQueryBuilder.getMany.mockResolvedValue(entities);

      // Act
      const result = await repository.findByUserId('user-123', filters);

      // Assert
      expect(mockQueryBuilder.setParameter).toHaveBeenCalledWith(
        'tag0',
        '%backend%',
      );
      expect(mockQueryBuilder.setParameter).toHaveBeenCalledWith(
        'tag1',
        '%urgent%',
      );
      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        '(task.tags ILIKE :tag0 OR task.tags ILIKE :tag1)',
      );
      expect(result).toHaveLength(1);
      expect(result[0].tags).toContain('backend');
      expect(result[0].tags).toContain('urgent');
    });

    it('should filter by due date range', async () => {
      // Arrange
      const entities: TaskEntity[] = [
        createTaskEntity('task-1', 'Task with deadline', 'user-123', 'TODO'),
      ];
      const dueDateFrom = new Date('2024-01-01');
      const dueDateTo = new Date('2024-12-31');
      const filters: TaskFilters = { dueDateFrom, dueDateTo };

      mockQueryBuilder.getMany.mockResolvedValue(entities);

      // Act
      const result = await repository.findByUserId('user-123', filters);

      // Assert
      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        'task.dueDate >= :dueDateFrom',
        { dueDateFrom },
      );
      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        'task.dueDate <= :dueDateTo',
        { dueDateTo },
      );
      expect(result).toHaveLength(1);
    });

    it('should apply multiple filters simultaneously', async () => {
      // Arrange
      const entity = createTaskEntity(
        'task-1',
        'Complex Task',
        'user-123',
        'IN_PROGRESS',
        'HIGH',
      );
      entity.tags = 'backend,sprint-2';
      entity.dueDate = new Date('2024-06-15');
      const entities: TaskEntity[] = [entity];

      const filters: TaskFilters = {
        status: TaskStatus.IN_PROGRESS,
        priority: TaskPriority.HIGH,
        search: 'complex',
        tags: ['backend'],
        dueDateFrom: new Date('2024-01-01'),
        dueDateTo: new Date('2024-12-31'),
      };

      mockQueryBuilder.getMany.mockResolvedValue(entities);

      // Act
      const result = await repository.findByUserId('user-123', filters);

      // Assert
      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        'task.status = :status',
        { status: 'IN_PROGRESS' },
      );
      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        'task.priority = :priority',
        { priority: 'HIGH' },
      );
      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        '(task.title ILIKE :search OR task.description ILIKE :search)',
        { search: '%complex%' },
      );
      expect(result).toHaveLength(1);
      expect(result[0].status).toBe(TaskStatus.IN_PROGRESS);
      expect(result[0].priority).toBe(TaskPriority.HIGH);
    });

    it('should return empty array when no tasks match filters', async () => {
      // Arrange
      mockQueryBuilder.getMany.mockResolvedValue([]);

      // Act
      const result = await repository.findByUserId('user-123', {
        status: TaskStatus.ARCHIVED,
      });

      // Assert
      expect(result).toEqual([]);
    });
  });

  describe('save', () => {
    it('should save a new task', async () => {
      // Arrange
      const task = Task.create({
        title: 'New Task',
        description: 'New task description',
        userId: 'user-123',
        priority: TaskPriority.MEDIUM,
      });

      const savedEntity = new TaskEntity();
      savedEntity.id = task.id;
      savedEntity.title = task.title;
      savedEntity.description = task.description;
      savedEntity.userId = task.userId;
      savedEntity.status = 'TODO';
      savedEntity.priority = 'MEDIUM';
      savedEntity.dueDate = null;
      savedEntity.tags = '';
      savedEntity.createdAt = task.createdAt;
      savedEntity.updatedAt = task.updatedAt;

      mockTypeOrmRepo.save.mockResolvedValue(savedEntity);

      // Act
      const result = await repository.save(task);

      // Assert
      expect(mockTypeOrmRepo.save).toHaveBeenCalledWith(
        expect.objectContaining({
          id: task.id,
          title: 'New Task',
          description: 'New task description',
          userId: 'user-123',
          status: 'TODO',
          priority: 'MEDIUM',
        }),
      );
      expect(result).toBeDefined();
      expect(result.id).toBe(task.id);
      expect(result.title).toBe('New Task');
    });

    it('should update an existing task', async () => {
      // Arrange
      const task = Task.create({
        id: 'existing-task',
        title: 'Updated Task',
        description: 'Updated description',
        userId: 'user-123',
        status: TaskStatus.IN_PROGRESS,
        priority: TaskPriority.HIGH,
      });

      const savedEntity = new TaskEntity();
      savedEntity.id = task.id;
      savedEntity.title = task.title;
      savedEntity.description = task.description;
      savedEntity.userId = task.userId;
      savedEntity.status = 'IN_PROGRESS';
      savedEntity.priority = 'HIGH';
      savedEntity.dueDate = null;
      savedEntity.tags = '';
      savedEntity.createdAt = task.createdAt;
      savedEntity.updatedAt = task.updatedAt;

      mockTypeOrmRepo.save.mockResolvedValue(savedEntity);

      // Act
      const result = await repository.save(task);

      // Assert
      expect(mockTypeOrmRepo.save).toHaveBeenCalled();
      expect(result.id).toBe('existing-task');
      expect(result.title).toBe('Updated Task');
      expect(result.status).toBe(TaskStatus.IN_PROGRESS);
    });

    it('should preserve tags when saving', async () => {
      // Arrange
      const task = Task.create({
        title: 'Task with tags',
        userId: 'user-123',
        tags: ['backend', 'urgent', 'bug-fix'],
      });

      const savedEntity = new TaskEntity();
      savedEntity.id = task.id;
      savedEntity.title = task.title;
      savedEntity.description = null;
      savedEntity.userId = task.userId;
      savedEntity.status = 'TODO';
      savedEntity.priority = 'MEDIUM';
      savedEntity.dueDate = null;
      savedEntity.tags = 'backend,urgent,bug-fix';
      savedEntity.createdAt = task.createdAt;
      savedEntity.updatedAt = task.updatedAt;

      mockTypeOrmRepo.save.mockResolvedValue(savedEntity);

      // Act
      const result = await repository.save(task);

      // Assert
      expect(mockTypeOrmRepo.save).toHaveBeenCalledWith(
        expect.objectContaining({
          tags: 'backend,urgent,bug-fix',
        }),
      );
      expect(result.tags).toEqual(['backend', 'urgent', 'bug-fix']);
    });
  });

  describe('delete', () => {
    it('should delete a task by id', async () => {
      // Arrange
      mockTypeOrmRepo.delete.mockResolvedValue({ affected: 1 } as any);

      // Act
      await repository.delete('task-123');

      // Assert
      expect(mockTypeOrmRepo.delete).toHaveBeenCalledWith('task-123');
    });

    it('should handle delete when task does not exist', async () => {
      // Arrange
      mockTypeOrmRepo.delete.mockResolvedValue({ affected: 0 } as any);

      // Act
      await repository.delete('non-existent');

      // Assert
      expect(mockTypeOrmRepo.delete).toHaveBeenCalledWith('non-existent');
      // No error should be thrown
    });
  });

  describe('existsById', () => {
    it('should return true when task exists', async () => {
      // Arrange
      mockTypeOrmRepo.count.mockResolvedValue(1);

      // Act
      const result = await repository.existsById('task-123');

      // Assert
      expect(mockTypeOrmRepo.count).toHaveBeenCalledWith({
        where: { id: 'task-123' },
      });
      expect(result).toBe(true);
    });

    it('should return false when task does not exist', async () => {
      // Arrange
      mockTypeOrmRepo.count.mockResolvedValue(0);

      // Act
      const result = await repository.existsById('non-existent');

      // Assert
      expect(mockTypeOrmRepo.count).toHaveBeenCalledWith({
        where: { id: 'non-existent' },
      });
      expect(result).toBe(false);
    });
  });
});

// Helper function to create a TaskEntity for testing
function createTaskEntity(
  id: string,
  title: string,
  userId: string,
  status: string,
  priority: string = 'MEDIUM',
): TaskEntity {
  const entity = new TaskEntity();
  entity.id = id;
  entity.title = title;
  entity.description = null;
  entity.userId = userId;
  entity.status = status;
  entity.priority = priority;
  entity.dueDate = null;
  entity.tags = '';
  entity.createdAt = new Date();
  entity.updatedAt = new Date();
  return entity;
}
