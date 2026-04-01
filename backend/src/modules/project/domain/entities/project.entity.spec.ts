import { Project } from './project.entity';
import { ProjectSettings } from '../value-objects/project-settings.vo';

describe('ProjectEntity', () => {
  describe('create', () => {
    it('should create a valid project with required fields', () => {
      // Arrange
      const props = {
        name: 'My Project',
        userId: 'user-123',
      };

      // Act
      const project = Project.create(props);

      // Assert
      expect(project).toBeDefined();
      expect(project.id).toBeDefined();
      expect(project.name).toBe('My Project');
      expect(project.userId).toBe('user-123');
      expect(project.description).toBeNull();
      expect(project.color).toBe('#4F46E5'); // Default color
      expect(project.icon).toBeNull();
      expect(project.isArchived).toBe(false);
      expect(project.settings).toBeDefined();
      expect(project.createdAt).toBeInstanceOf(Date);
      expect(project.updatedAt).toBeInstanceOf(Date);
    });

    it('should create a project with all optional fields', () => {
      // Arrange
      const settings = ProjectSettings.create({
        defaultView: 'list',
        taskGrouping: 'priority',
        showCompletedTasks: false,
        sortOrder: 'dueDate',
      });

      const props = {
        id: 'project-123',
        name: 'Complete Project',
        description: 'This is a complete project description',
        color: '#FF5733',
        icon: '📁',
        userId: 'user-456',
        isArchived: false,
        settings,
        createdAt: new Date('2024-01-01'),
        updatedAt: new Date('2024-01-02'),
      };

      // Act
      const project = Project.create(props);

      // Assert
      expect(project.id).toBe('project-123');
      expect(project.name).toBe('Complete Project');
      expect(project.description).toBe(
        'This is a complete project description',
      );
      expect(project.color).toBe('#FF5733');
      expect(project.icon).toBe('📁');
      expect(project.isArchived).toBe(false);
      expect(project.settings).toBe(settings);
      expect(project.createdAt).toEqual(new Date('2024-01-01'));
      expect(project.updatedAt).toEqual(new Date('2024-01-02'));
    });

    it('should generate UUID if id is not provided', () => {
      // Arrange
      const props = {
        name: 'Test Project',
        userId: 'user-789',
      };

      // Act
      const project = Project.create(props);

      // Assert
      expect(project.id).toBeDefined();
      expect(project.id).toMatch(
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i,
      );
    });

    it('should throw error if name is empty', () => {
      // Arrange
      const props = {
        name: '',
        userId: 'user-123',
      };

      // Act & Assert
      expect(() => Project.create(props)).toThrow('Project name is required');
    });

    it('should throw error if name is too short', () => {
      // Arrange
      const props = {
        name: 'P',
        userId: 'user-123',
      };

      // Act & Assert
      expect(() => Project.create(props)).toThrow(
        'Project name must be between 2 and 100 characters',
      );
    });

    it('should throw error if name is too long', () => {
      // Arrange
      const props = {
        name: 'P'.repeat(101),
        userId: 'user-123',
      };

      // Act & Assert
      expect(() => Project.create(props)).toThrow(
        'Project name must be between 2 and 100 characters',
      );
    });

    it('should throw error if description is too long', () => {
      // Arrange
      const props = {
        name: 'Valid Project',
        description: 'D'.repeat(1001),
        userId: 'user-123',
      };

      // Act & Assert
      expect(() => Project.create(props)).toThrow(
        'Project description cannot exceed 1000 characters',
      );
    });

    it('should throw error if color is not valid hex', () => {
      // Arrange
      const props = {
        name: 'Valid Project',
        color: 'invalid-color',
        userId: 'user-123',
      };

      // Act & Assert
      expect(() => Project.create(props)).toThrow(
        'Invalid color format. Must be hex color code',
      );
    });

    it('should accept valid hex color formats', () => {
      // Test various valid hex formats
      const validColors = ['#FFF', '#FFFFFF', '#123456', '#aAbBcC'];

      validColors.forEach((color) => {
        const project = Project.create({
          name: 'Test Project',
          color,
          userId: 'user-123',
        });
        expect(project.color).toBe(color.toUpperCase());
      });
    });

    it('should throw error if userId is empty', () => {
      // Arrange
      const props = {
        name: 'Valid Project',
        userId: '',
      };

      // Act & Assert
      expect(() => Project.create(props)).toThrow('User ID is required');
    });

    it('should create project with default settings if not provided', () => {
      // Arrange
      const props = {
        name: 'Project with Default Settings',
        userId: 'user-123',
      };

      // Act
      const project = Project.create(props);

      // Assert
      expect(project.settings).toBeDefined();
      expect(project.settings.defaultView).toBe('kanban');
      expect(project.settings.taskGrouping).toBeNull();
      expect(project.settings.showCompletedTasks).toBe(true);
      expect(project.settings.sortOrder).toBe('manual');
    });
  });

  describe('archive', () => {
    it('should archive an active project', () => {
      // Arrange
      const project = Project.create({
        name: 'Active Project',
        userId: 'user-123',
      });
      const originalUpdatedAt = project.updatedAt;

      // Act
      project.archive();

      // Assert
      expect(project.isArchived).toBe(true);
      // Since archive updates the timestamp, it should be different
      expect(project.updatedAt).not.toBe(originalUpdatedAt);
    });

    it('should not throw when archiving already archived project', () => {
      // Arrange
      const project = Project.create({
        name: 'Already Archived',
        userId: 'user-123',
        isArchived: true,
      });

      // Act & Assert
      expect(() => project.archive()).not.toThrow();
      expect(project.isArchived).toBe(true);
    });
  });

  describe('unarchive', () => {
    it('should unarchive an archived project', () => {
      // Arrange
      const project = Project.create({
        name: 'Archived Project',
        userId: 'user-123',
        isArchived: true,
      });
      const originalUpdatedAt = project.updatedAt;

      // Act
      project.unarchive();

      // Assert
      expect(project.isArchived).toBe(false);
      // Since unarchive updates the timestamp, it should be different
      expect(project.updatedAt).not.toBe(originalUpdatedAt);
    });

    it('should not throw when unarchiving active project', () => {
      // Arrange
      const project = Project.create({
        name: 'Active Project',
        userId: 'user-123',
        isArchived: false,
      });

      // Act & Assert
      expect(() => project.unarchive()).not.toThrow();
      expect(project.isArchived).toBe(false);
    });
  });

  describe('updateName', () => {
    it('should update project name', () => {
      // Arrange
      const project = Project.create({
        name: 'Original Name',
        userId: 'user-123',
      });
      const originalUpdatedAt = project.updatedAt;

      // Act
      project.updateName('New Name');

      // Assert
      expect(project.name).toBe('New Name');
      // Since updateName updates the timestamp, it should be different
      expect(project.updatedAt).not.toBe(originalUpdatedAt);
    });

    it('should throw error when updating name on archived project', () => {
      // Arrange
      const project = Project.create({
        name: 'Archived Project',
        userId: 'user-123',
        isArchived: true,
      });

      // Act & Assert
      expect(() => project.updateName('New Name')).toThrow(
        'Cannot modify archived project',
      );
    });

    it('should throw error for invalid name', () => {
      // Arrange
      const project = Project.create({
        name: 'Valid Name',
        userId: 'user-123',
      });

      // Act & Assert
      expect(() => project.updateName('')).toThrow('Project name is required');
      expect(() => project.updateName('A')).toThrow(
        'Project name must be between 2 and 100 characters',
      );
    });
  });

  describe('updateDescription', () => {
    it('should update project description', () => {
      // Arrange
      const project = Project.create({
        name: 'Test Project',
        userId: 'user-123',
      });

      // Act
      project.updateDescription('New description');

      // Assert
      expect(project.description).toBe('New description');
    });

    it('should set description to null when empty string provided', () => {
      // Arrange
      const project = Project.create({
        name: 'Test Project',
        description: 'Original description',
        userId: 'user-123',
      });

      // Act
      project.updateDescription('');

      // Assert
      expect(project.description).toBeNull();
    });

    it('should throw error when updating description on archived project', () => {
      // Arrange
      const project = Project.create({
        name: 'Archived Project',
        userId: 'user-123',
        isArchived: true,
      });

      // Act & Assert
      expect(() => project.updateDescription('New description')).toThrow(
        'Cannot modify archived project',
      );
    });

    it('should throw error for description exceeding 1000 characters', () => {
      // Arrange
      const project = Project.create({
        name: 'Test Project',
        userId: 'user-123',
      });

      // Act & Assert
      expect(() => project.updateDescription('D'.repeat(1001))).toThrow(
        'Project description cannot exceed 1000 characters',
      );
    });
  });

  describe('updateColor', () => {
    it('should update project color', () => {
      // Arrange
      const project = Project.create({
        name: 'Test Project',
        userId: 'user-123',
        color: '#FF0000',
      });

      // Act
      project.updateColor('#00FF00');

      // Assert
      expect(project.color).toBe('#00FF00');
    });

    it('should normalize color to uppercase', () => {
      // Arrange
      const project = Project.create({
        name: 'Test Project',
        userId: 'user-123',
      });

      // Act
      project.updateColor('#aabbcc');

      // Assert
      expect(project.color).toBe('#AABBCC');
    });

    it('should throw error when updating color on archived project', () => {
      // Arrange
      const project = Project.create({
        name: 'Archived Project',
        userId: 'user-123',
        isArchived: true,
      });

      // Act & Assert
      expect(() => project.updateColor('#FF0000')).toThrow(
        'Cannot modify archived project',
      );
    });

    it('should throw error for invalid color format', () => {
      // Arrange
      const project = Project.create({
        name: 'Test Project',
        userId: 'user-123',
      });

      // Act & Assert
      expect(() => project.updateColor('red')).toThrow(
        'Invalid color format. Must be hex color code',
      );
      expect(() => project.updateColor('#GGGGGG')).toThrow(
        'Invalid color format. Must be hex color code',
      );
    });
  });

  describe('updateIcon', () => {
    it('should update project icon', () => {
      // Arrange
      const project = Project.create({
        name: 'Test Project',
        userId: 'user-123',
      });

      // Act
      project.updateIcon('🚀');

      // Assert
      expect(project.icon).toBe('🚀');
    });

    it('should set icon to null when empty string provided', () => {
      // Arrange
      const project = Project.create({
        name: 'Test Project',
        icon: '📁',
        userId: 'user-123',
      });

      // Act
      project.updateIcon('');

      // Assert
      expect(project.icon).toBeNull();
    });

    it('should throw error when updating icon on archived project', () => {
      // Arrange
      const project = Project.create({
        name: 'Archived Project',
        userId: 'user-123',
        isArchived: true,
      });

      // Act & Assert
      expect(() => project.updateIcon('🚀')).toThrow(
        'Cannot modify archived project',
      );
    });
  });

  describe('updateSettings', () => {
    it('should update project settings', () => {
      // Arrange
      const project = Project.create({
        name: 'Test Project',
        userId: 'user-123',
      });

      const newSettings = ProjectSettings.create({
        defaultView: 'list',
        taskGrouping: 'status',
        showCompletedTasks: false,
        sortOrder: 'priority',
      });

      // Act
      project.updateSettings(newSettings);

      // Assert
      expect(project.settings).toBe(newSettings);
      expect(project.settings.defaultView).toBe('list');
      expect(project.settings.taskGrouping).toBe('status');
    });

    it('should throw error when updating settings on archived project', () => {
      // Arrange
      const project = Project.create({
        name: 'Archived Project',
        userId: 'user-123',
        isArchived: true,
      });

      const newSettings = ProjectSettings.create({});

      // Act & Assert
      expect(() => project.updateSettings(newSettings)).toThrow(
        'Cannot modify archived project',
      );
    });
  });

  describe('canBeModified', () => {
    it('should return true for active project', () => {
      // Arrange
      const project = Project.create({
        name: 'Active Project',
        userId: 'user-123',
        isArchived: false,
      });

      // Act & Assert
      expect(project.canBeModified()).toBe(true);
    });

    it('should return false for archived project', () => {
      // Arrange
      const project = Project.create({
        name: 'Archived Project',
        userId: 'user-123',
        isArchived: true,
      });

      // Act & Assert
      expect(project.canBeModified()).toBe(false);
    });
  });

  describe('sanitizeDescription', () => {
    it('should sanitize HTML in description', () => {
      // Arrange
      const project = Project.create({
        name: 'Test Project',
        description: '<script>alert("XSS")</script>Safe text',
        userId: 'user-123',
      });

      // Assert - script tags should be removed
      expect(project.description).not.toContain('<script>');
      expect(project.description).toContain('Safe text');
    });

    it('should preserve safe HTML tags', () => {
      // Arrange
      const project = Project.create({
        name: 'Test Project',
        description: 'Text with <b>bold</b> and <i>italic</i>',
        userId: 'user-123',
      });

      // Assert - safe tags should be preserved
      expect(project.description).toContain('<b>bold</b>');
      expect(project.description).toContain('<i>italic</i>');
    });

    it('should remove dangerous event handlers', () => {
      // Arrange
      const project = Project.create({
        name: 'Test Project',
        description: '<div onclick="alert(\'XSS\')">Click me</div>',
        userId: 'user-123',
      });

      // Assert - onclick handler should be removed
      expect(project.description).not.toContain('onclick');
      expect(project.description).toContain('Click me');
    });

    it('should handle null description without sanitization', () => {
      // Arrange
      const project = Project.create({
        name: 'Test Project',
        description: null,
        userId: 'user-123',
      });

      // Assert
      expect(project.description).toBeNull();
    });
  });

  describe('edge cases', () => {
    it('should handle very long project names within limits', () => {
      // Arrange
      const longName = 'a'.repeat(100);

      // Act
      const project = Project.create({
        name: longName,
        userId: 'user-123',
      });

      // Assert
      expect(project.name).toBe(longName);
    });

    it('should handle unicode characters in project name', () => {
      // Act
      const project = Project.create({
        name: '项目名称 🚀',
        userId: 'user-123',
      });

      // Assert
      expect(project.name).toBe('项目名称 🚀');
    });

    it('should handle special characters in project name', () => {
      // Act
      const project = Project.create({
        name: 'Project #1 @Home & Work!',
        userId: 'user-123',
      });

      // Assert
      expect(project.name).toBe('Project #1 @Home & Work!');
    });

    it('should maintain immutability of settings', () => {
      // Arrange
      const settings1 = ProjectSettings.create({ defaultTaskStatus: 'TODO' });
      const project = Project.create({
        name: 'Test Project',
        userId: 'user-123',
        settings: settings1,
      });

      // Act
      const settings2 = ProjectSettings.create({
        defaultTaskStatus: 'IN_PROGRESS',
      });
      project.updateSettings(settings2);

      // Assert - original settings should not be modified
      expect(project.settings).toBe(settings2);
      expect(project.settings).not.toBe(settings1);
    });
  });
});
