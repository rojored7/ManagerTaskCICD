import { TaskResponseDto } from './task-response.dto';

describe('TaskResponseDto', () => {
  describe('fromDomain', () => {
    it('should map domain task to response DTO correctly', () => {
      // Arrange
      const domainTask = {
        id: 'task-123',
        title: 'Test Task',
        description: 'Test Description',
        userId: 'user-123',
        status: 'TODO',
        priority: 'HIGH',
        dueDate: new Date('2024-12-31T23:59:59Z'),
        tags: ['urgent', 'important'],
        createdAt: new Date('2024-01-01T00:00:00Z'),
        updatedAt: new Date('2024-01-02T00:00:00Z'),
      };

      // Act
      const result = TaskResponseDto.fromDomain(domainTask);

      // Assert
      expect(result).toEqual({
        id: 'task-123',
        title: 'Test Task',
        description: 'Test Description',
        userId: 'user-123',
        status: 'TODO',
        priority: 'HIGH',
        dueDate: '2024-12-31T23:59:59.000Z',
        tags: ['urgent', 'important'],
        createdAt: '2024-01-01T00:00:00.000Z',
        updatedAt: '2024-01-02T00:00:00.000Z',
      });
    });

    it('should handle null description correctly', () => {
      // Arrange
      const domainTask = {
        id: 'task-123',
        title: 'Test Task',
        description: null,
        userId: 'user-123',
        status: 'TODO',
        priority: 'MEDIUM',
        dueDate: null,
        tags: [],
        createdAt: new Date('2024-01-01T00:00:00Z'),
        updatedAt: new Date('2024-01-02T00:00:00Z'),
      };

      // Act
      const result = TaskResponseDto.fromDomain(domainTask);

      // Assert
      expect(result.description).toBeNull();
    });

    it('should handle null dueDate correctly', () => {
      // Arrange
      const domainTask = {
        id: 'task-123',
        title: 'Test Task',
        description: 'Test Description',
        userId: 'user-123',
        status: 'TODO',
        priority: 'LOW',
        dueDate: null,
        tags: [],
        createdAt: new Date('2024-01-01T00:00:00Z'),
        updatedAt: new Date('2024-01-02T00:00:00Z'),
      };

      // Act
      const result = TaskResponseDto.fromDomain(domainTask);

      // Assert
      expect(result.dueDate).toBeNull();
    });

    it('should handle empty tags array correctly', () => {
      // Arrange
      const domainTask = {
        id: 'task-123',
        title: 'Test Task',
        description: 'Test Description',
        userId: 'user-123',
        status: 'IN_PROGRESS',
        priority: 'URGENT',
        dueDate: new Date('2024-12-31T23:59:59Z'),
        tags: [],
        createdAt: new Date('2024-01-01T00:00:00Z'),
        updatedAt: new Date('2024-01-02T00:00:00Z'),
      };

      // Act
      const result = TaskResponseDto.fromDomain(domainTask);

      // Assert
      expect(result.tags).toEqual([]);
    });

    it('should handle undefined optional fields correctly', () => {
      // Arrange
      const domainTask = {
        id: 'task-123',
        title: 'Test Task',
        description: undefined,
        userId: 'user-123',
        status: 'TODO',
        priority: 'MEDIUM',
        dueDate: undefined,
        tags: undefined,
        createdAt: new Date('2024-01-01T00:00:00Z'),
        updatedAt: new Date('2024-01-02T00:00:00Z'),
      };

      // Act
      const result = TaskResponseDto.fromDomain(domainTask);

      // Assert
      expect(result.description).toBeNull();
      expect(result.dueDate).toBeNull();
      expect(result.tags).toEqual([]);
    });

    it('should handle all task statuses correctly', () => {
      const statuses = ['TODO', 'IN_PROGRESS', 'DONE', 'ARCHIVED'];

      statuses.forEach((status) => {
        // Arrange
        const domainTask = {
          id: 'task-123',
          title: 'Test Task',
          description: 'Test Description',
          userId: 'user-123',
          status,
          priority: 'MEDIUM',
          dueDate: null,
          tags: [],
          createdAt: new Date('2024-01-01T00:00:00Z'),
          updatedAt: new Date('2024-01-02T00:00:00Z'),
        };

        // Act
        const result = TaskResponseDto.fromDomain(domainTask);

        // Assert
        expect(result.status).toBe(status);
      });
    });

    it('should handle all priority levels correctly', () => {
      const priorities = ['LOW', 'MEDIUM', 'HIGH', 'URGENT'];

      priorities.forEach((priority) => {
        // Arrange
        const domainTask = {
          id: 'task-123',
          title: 'Test Task',
          description: 'Test Description',
          userId: 'user-123',
          status: 'TODO',
          priority,
          dueDate: null,
          tags: [],
          createdAt: new Date('2024-01-01T00:00:00Z'),
          updatedAt: new Date('2024-01-02T00:00:00Z'),
        };

        // Act
        const result = TaskResponseDto.fromDomain(domainTask);

        // Assert
        expect(result.priority).toBe(priority);
      });
    });

    it('should preserve all required fields', () => {
      // Arrange
      const domainTask = {
        id: 'task-123',
        title: 'Test Task',
        description: 'Test Description',
        userId: 'user-123',
        status: 'DONE',
        priority: 'HIGH',
        dueDate: new Date('2024-12-31T23:59:59Z'),
        tags: ['tag1', 'tag2', 'tag3'],
        createdAt: new Date('2024-01-01T00:00:00Z'),
        updatedAt: new Date('2024-01-02T00:00:00Z'),
      };

      // Act
      const result = TaskResponseDto.fromDomain(domainTask);

      // Assert
      expect(result).toHaveProperty('id');
      expect(result).toHaveProperty('title');
      expect(result).toHaveProperty('description');
      expect(result).toHaveProperty('userId');
      expect(result).toHaveProperty('status');
      expect(result).toHaveProperty('priority');
      expect(result).toHaveProperty('dueDate');
      expect(result).toHaveProperty('tags');
      expect(result).toHaveProperty('createdAt');
      expect(result).toHaveProperty('updatedAt');
    });
  });
});
