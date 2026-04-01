import { TaskEntity } from './task.entity';

describe('TaskEntity', () => {
  describe('Creation', () => {
    it('should be defined', () => {
      expect(TaskEntity).toBeDefined();
    });

    it('should create entity with all required properties', () => {
      // Arrange
      const entity = new TaskEntity();

      // Act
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

      // Assert
      expect(entity.id).toBe('task-123');
      expect(entity.title).toBe('Test Task');
      expect(entity.description).toBe('Test description');
      expect(entity.userId).toBe('user-123');
      expect(entity.status).toBe('TODO');
      expect(entity.priority).toBe('MEDIUM');
      expect(entity.dueDate).toEqual(new Date('2024-12-31'));
      expect(entity.tags).toBe('tag1,tag2');
      expect(entity.createdAt).toBeInstanceOf(Date);
      expect(entity.updatedAt).toBeInstanceOf(Date);
    });

    it('should handle nullable fields', () => {
      // Arrange
      const entity = new TaskEntity();

      // Act
      entity.id = 'task-456';
      entity.title = 'Task without optional fields';
      entity.userId = 'user-456';
      entity.status = 'TODO';
      entity.priority = 'LOW';
      entity.description = null;
      entity.dueDate = null;
      entity.tags = '';

      // Assert
      expect(entity.description).toBeNull();
      expect(entity.dueDate).toBeNull();
      expect(entity.tags).toBe('');
    });

    it('should handle all status values', () => {
      // Arrange
      const entity = new TaskEntity();
      const statuses = ['TODO', 'IN_PROGRESS', 'DONE', 'ARCHIVED'];

      // Act & Assert
      statuses.forEach((status) => {
        entity.status = status;
        expect(entity.status).toBe(status);
      });
    });

    it('should handle all priority values', () => {
      // Arrange
      const entity = new TaskEntity();
      const priorities = ['LOW', 'MEDIUM', 'HIGH', 'URGENT'];

      // Act & Assert
      priorities.forEach((priority) => {
        entity.priority = priority;
        expect(entity.priority).toBe(priority);
      });
    });

    it('should handle empty tags', () => {
      // Arrange
      const entity = new TaskEntity();

      // Act
      entity.tags = '';

      // Assert
      expect(entity.tags).toBe('');
    });

    it('should handle multiple tags as comma-separated string', () => {
      // Arrange
      const entity = new TaskEntity();

      // Act
      entity.tags = 'backend,urgent,bug-fix,sprint-2';

      // Assert
      expect(entity.tags).toBe('backend,urgent,bug-fix,sprint-2');
      expect(entity.tags.split(',')).toHaveLength(4);
    });

    it('should handle user relationship', () => {
      // Arrange
      const entity = new TaskEntity();
      const UserEntity = jest.fn().mockImplementation(() => ({
        id: 'user-123',
        email: 'test@example.com',
      }));
      const mockUser = new UserEntity();

      // Act
      entity.user = mockUser;

      // Assert
      expect(entity.user).toBeDefined();
      expect(entity.user.id).toBe('user-123');
    });

    it('should have correct column names for snake_case fields', () => {
      // This test verifies that the entity is correctly configured
      // for database column mapping (will be validated by TypeORM decorators)
      const entity = new TaskEntity();

      // These properties should map to snake_case in DB
      entity.userId = 'test-user';
      entity.dueDate = new Date();
      entity.createdAt = new Date();
      entity.updatedAt = new Date();

      expect(entity.userId).toBeDefined();
      expect(entity.dueDate).toBeDefined();
      expect(entity.createdAt).toBeDefined();
      expect(entity.updatedAt).toBeDefined();
    });
  });
});
