import { Task, TaskProps, TaskStatus, TaskPriority } from './task.entity';

describe('Task Entity', () => {
  describe('create', () => {
    it('should create a valid task with required fields', () => {
      // Arrange
      const props: TaskProps = {
        title: 'Test Task',
        userId: 'user-123',
      };

      // Act
      const task = Task.create(props);

      // Assert
      expect(task).toBeDefined();
      expect(task.id).toBeDefined();
      expect(task.title).toBe('Test Task');
      expect(task.userId).toBe('user-123');
      expect(task.projectId).toBeNull();
      expect(task.description).toBeNull();
      expect(task.status).toBe(TaskStatus.TODO);
      expect(task.priority).toBe(TaskPriority.MEDIUM);
      expect(task.dueDate).toBeNull();
      expect(task.tags).toEqual([]);
      expect(task.createdAt).toBeInstanceOf(Date);
      expect(task.updatedAt).toBeInstanceOf(Date);
    });

    it('should create a task with all optional fields', () => {
      // Arrange
      const dueDate = new Date('2024-12-31');
      const props: TaskProps = {
        id: 'custom-id',
        title: 'Complete Task',
        description: 'A detailed description',
        userId: 'user-456',
        status: TaskStatus.IN_PROGRESS,
        priority: TaskPriority.HIGH,
        dueDate,
        tags: ['urgent', 'important'],
      };

      // Act
      const task = Task.create(props);

      // Assert
      expect(task.id).toBe('custom-id');
      expect(task.title).toBe('Complete Task');
      expect(task.description).toBe('A detailed description');
      expect(task.status).toBe(TaskStatus.IN_PROGRESS);
      expect(task.priority).toBe(TaskPriority.HIGH);
      expect(task.dueDate).toEqual(dueDate);
      expect(task.tags).toEqual(['urgent', 'important']);
    });

    it('should fail when title is empty', () => {
      // Arrange
      const props: TaskProps = {
        title: '',
        userId: 'user-123',
      };

      // Act & Assert
      expect(() => Task.create(props)).toThrow('Title is required');
    });

    it('should fail when title is too short', () => {
      // Arrange
      const props: TaskProps = {
        title: 'ab',
        userId: 'user-123',
      };

      // Act & Assert
      expect(() => Task.create(props)).toThrow(
        'Title must be between 3 and 200 characters',
      );
    });

    it('should fail when title is too long', () => {
      // Arrange
      const props: TaskProps = {
        title: 'a'.repeat(201),
        userId: 'user-123',
      };

      // Act & Assert
      expect(() => Task.create(props)).toThrow(
        'Title must be between 3 and 200 characters',
      );
    });

    it('should fail when userId is empty', () => {
      // Arrange
      const props: TaskProps = {
        title: 'Valid Title',
        userId: '',
      };

      // Act & Assert
      expect(() => Task.create(props)).toThrow('User ID is required');
    });

    it('should create a task with projectId', () => {
      // Arrange
      const props: TaskProps = {
        title: 'Project Task',
        userId: 'user-123',
        projectId: 'project-456',
      };

      // Act
      const task = Task.create(props);

      // Assert
      expect(task.projectId).toBe('project-456');
    });

    it('should create a personal task without projectId', () => {
      // Arrange
      const props: TaskProps = {
        title: 'Personal Task',
        userId: 'user-123',
        projectId: null,
      };

      // Act
      const task = Task.create(props);

      // Assert
      expect(task.projectId).toBeNull();
    });
  });

  describe('update', () => {
    let task: Task;

    beforeEach(() => {
      task = Task.create({
        title: 'Original Title',
        userId: 'user-123',
      });
    });

    it('should update title', () => {
      // Act
      task.update({ title: 'Updated Title' });

      // Assert
      expect(task.title).toBe('Updated Title');
      expect(task.updatedAt).toBeInstanceOf(Date);
    });

    it('should update description', () => {
      // Act
      task.update({ description: 'New description' });

      // Assert
      expect(task.description).toBe('New description');
    });

    it('should update priority', () => {
      // Act
      task.update({ priority: TaskPriority.HIGH });

      // Assert
      expect(task.priority).toBe(TaskPriority.HIGH);
    });

    it('should update due date', () => {
      // Arrange
      const newDueDate = new Date('2024-06-30');

      // Act
      task.update({ dueDate: newDueDate });

      // Assert
      expect(task.dueDate).toEqual(newDueDate);
    });

    it('should fail when updating with empty title', () => {
      // Act & Assert
      expect(() => task.update({ title: '' })).toThrow('Title is required');
    });

    it('should fail when updating with title too short', () => {
      // Act & Assert
      expect(() => task.update({ title: 'ab' })).toThrow(
        'Title must be between 3 and 200 characters',
      );
    });
  });

  describe('changeStatus', () => {
    let task: Task;

    beforeEach(() => {
      task = Task.create({
        title: 'Test Task',
        userId: 'user-123',
        status: TaskStatus.TODO,
      });
    });

    it('should change status from TODO to IN_PROGRESS', () => {
      // Act
      task.changeStatus(TaskStatus.IN_PROGRESS);

      // Assert
      expect(task.status).toBe(TaskStatus.IN_PROGRESS);
      expect(task.updatedAt).toBeInstanceOf(Date);
    });

    it('should change status from IN_PROGRESS to DONE', () => {
      // Arrange
      task.changeStatus(TaskStatus.IN_PROGRESS);

      // Act
      task.changeStatus(TaskStatus.DONE);

      // Assert
      expect(task.status).toBe(TaskStatus.DONE);
    });

    it('should change status from any state to ARCHIVED', () => {
      // Act
      task.changeStatus(TaskStatus.ARCHIVED);

      // Assert
      expect(task.status).toBe(TaskStatus.ARCHIVED);
    });

    it('should fail when making invalid transition from TODO to DONE', () => {
      // Act & Assert
      expect(() => task.changeStatus(TaskStatus.DONE)).toThrow(
        'Cannot transition from TODO to DONE',
      );
    });

    it('should fail when making invalid transition from DONE to IN_PROGRESS', () => {
      // Arrange
      task.changeStatus(TaskStatus.IN_PROGRESS);
      task.changeStatus(TaskStatus.DONE);

      // Act & Assert
      expect(() => task.changeStatus(TaskStatus.IN_PROGRESS)).toThrow(
        'Cannot transition from DONE to IN_PROGRESS',
      );
    });

    it('should fail when making invalid transition from ARCHIVED to any state except ARCHIVED', () => {
      // Arrange
      task.changeStatus(TaskStatus.ARCHIVED);

      // Act & Assert
      expect(() => task.changeStatus(TaskStatus.TODO)).toThrow(
        'Cannot transition from ARCHIVED to TODO',
      );
      expect(() => task.changeStatus(TaskStatus.IN_PROGRESS)).toThrow(
        'Cannot transition from ARCHIVED to IN_PROGRESS',
      );
      expect(() => task.changeStatus(TaskStatus.DONE)).toThrow(
        'Cannot transition from ARCHIVED to DONE',
      );
    });
  });

  describe('addTag', () => {
    let task: Task;

    beforeEach(() => {
      task = Task.create({
        title: 'Test Task',
        userId: 'user-123',
      });
    });

    it('should add a tag to empty tags list', () => {
      // Act
      task.addTag('important');

      // Assert
      expect(task.tags).toEqual(['important']);
      expect(task.updatedAt).toBeInstanceOf(Date);
    });

    it('should add multiple tags', () => {
      // Act
      task.addTag('urgent');
      task.addTag('bug');

      // Assert
      expect(task.tags).toEqual(['urgent', 'bug']);
    });

    it('should not add duplicate tags', () => {
      // Act
      task.addTag('important');
      task.addTag('important');

      // Assert
      expect(task.tags).toEqual(['important']);
    });

    it('should fail when adding empty tag', () => {
      // Act & Assert
      expect(() => task.addTag('')).toThrow('Tag cannot be empty');
    });

    it('should fail when adding tag that is too long', () => {
      // Act & Assert
      expect(() => task.addTag('a'.repeat(31))).toThrow(
        'Tag must be 30 characters or less',
      );
    });
  });

  describe('removeTag', () => {
    let task: Task;

    beforeEach(() => {
      task = Task.create({
        title: 'Test Task',
        userId: 'user-123',
        tags: ['urgent', 'important', 'bug'],
      });
    });

    it('should remove an existing tag', () => {
      // Act
      task.removeTag('important');

      // Assert
      expect(task.tags).toEqual(['urgent', 'bug']);
      expect(task.updatedAt).toBeInstanceOf(Date);
    });

    it('should not fail when removing non-existent tag', () => {
      // Act
      task.removeTag('non-existent');

      // Assert
      expect(task.tags).toEqual(['urgent', 'important', 'bug']);
    });

    it('should handle removing a tag properly', () => {
      // Arrange
      task.addTag('urgent');
      task.addTag('bug');

      // Act
      task.removeTag('urgent');

      // Assert
      expect(task.tags).toEqual(['important', 'bug']);
    });
  });

  describe('clone', () => {
    it('should create a copy of the task with new ID', () => {
      // Arrange
      const original = Task.create({
        title: 'Original Task',
        description: 'Original description',
        userId: 'user-123',
        projectId: 'project-789',
        priority: TaskPriority.HIGH,
        tags: ['urgent', 'important'],
      });

      // Act
      const cloned = original.clone();

      // Assert
      expect(cloned.id).not.toBe(original.id);
      expect(cloned.title).toBe(original.title);
      expect(cloned.description).toBe(original.description);
      expect(cloned.userId).toBe(original.userId);
      expect(cloned.projectId).toBe(original.projectId);
      expect(cloned.priority).toBe(original.priority);
      expect(cloned.status).toBe(TaskStatus.TODO); // Reset to TODO
      expect(cloned.tags).toEqual(original.tags);
      expect(cloned.createdAt).toBeInstanceOf(Date);
      expect(cloned.updatedAt).toBeInstanceOf(Date);
    });
  });

  describe('assignToProject', () => {
    let task: Task;

    beforeEach(() => {
      task = Task.create({
        title: 'Test Task',
        userId: 'user-123',
      });
    });

    it('should assign task to a project', () => {
      // Act
      task.assignToProject('project-123');

      // Assert
      expect(task.projectId).toBe('project-123');
      expect(task.updatedAt).toBeInstanceOf(Date);
    });

    it('should change project assignment', () => {
      // Arrange
      task.assignToProject('project-123');

      // Act
      task.assignToProject('project-456');

      // Assert
      expect(task.projectId).toBe('project-456');
    });

    it('should not update if assigning to same project', () => {
      // Arrange
      task.assignToProject('project-123');
      const originalUpdatedAt = task.updatedAt;

      // Act
      task.assignToProject('project-123');

      // Assert
      expect(task.projectId).toBe('project-123');
      expect(task.updatedAt).toBe(originalUpdatedAt);
    });

    it('should fail when assigning to archived project', () => {
      // Act & Assert
      expect(() => task.assignToProject('project-123', true)).toThrow(
        'Cannot assign task to archived project',
      );
    });

    it('should allow assigning null projectId', () => {
      // Arrange
      task.assignToProject('project-123');

      // Act
      task.assignToProject(null);

      // Assert
      expect(task.projectId).toBeNull();
    });
  });

  describe('removeFromProject', () => {
    it('should remove task from project', () => {
      // Arrange
      const task = Task.create({
        title: 'Test Task',
        userId: 'user-123',
        projectId: 'project-456',
      });

      // Act
      task.removeFromProject();

      // Assert
      expect(task.projectId).toBeNull();
      expect(task.updatedAt).toBeInstanceOf(Date);
    });

    it('should handle removing from project when already null', () => {
      // Arrange
      const task = Task.create({
        title: 'Test Task',
        userId: 'user-123',
      });

      // Act
      task.removeFromProject();

      // Assert
      expect(task.projectId).toBeNull();
    });
  });

  describe('update with projectId', () => {
    let task: Task;

    beforeEach(() => {
      task = Task.create({
        title: 'Test Task',
        userId: 'user-123',
      });
    });

    it('should update projectId through update method', () => {
      // Act
      task.update({ projectId: 'project-789' });

      // Assert
      expect(task.projectId).toBe('project-789');
    });

    it('should clear projectId through update method', () => {
      // Arrange
      task.assignToProject('project-123');

      // Act
      task.update({ projectId: null });

      // Assert
      expect(task.projectId).toBeNull();
    });
  });

  describe('toJSON', () => {
    it('should serialize task to JSON', () => {
      // Arrange
      const task = Task.create({
        id: 'task-123',
        title: 'Test Task',
        description: 'Test description',
        userId: 'user-123',
        projectId: 'project-456',
        priority: TaskPriority.HIGH,
        status: TaskStatus.IN_PROGRESS,
        tags: ['urgent'],
      });

      // Act
      const json = task.toJSON();

      // Assert
      expect(json).toEqual({
        id: 'task-123',
        title: 'Test Task',
        description: 'Test description',
        userId: 'user-123',
        projectId: 'project-456',
        priority: 'HIGH',
        status: 'IN_PROGRESS',
        dueDate: null,
        tags: ['urgent'],
        assignedTo: null,
        createdAt: expect.any(String),
        updatedAt: expect.any(String),
      });
    });
  });
});
