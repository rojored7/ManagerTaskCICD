import {
  ProjectSettings,
  ViewType,
  GroupingType,
  SortOrderType,
} from './project-settings.vo';

describe('ProjectSettings Value Object', () => {
  describe('create', () => {
    it('should create settings with default values when no props provided', () => {
      // Act
      const settings = ProjectSettings.create({});

      // Assert
      expect(settings).toBeDefined();
      expect(settings.defaultView).toBe('kanban');
      expect(settings.taskGrouping).toBeNull();
      expect(settings.showCompletedTasks).toBe(true);
      expect(settings.sortOrder).toBe('manual');
    });

    it('should create settings with custom values', () => {
      // Arrange
      const props = {
        defaultView: 'list' as ViewType,
        taskGrouping: 'priority' as GroupingType,
        showCompletedTasks: false,
        sortOrder: 'dueDate' as SortOrderType,
      };

      // Act
      const settings = ProjectSettings.create(props);

      // Assert
      expect(settings.defaultView).toBe('list');
      expect(settings.taskGrouping).toBe('priority');
      expect(settings.showCompletedTasks).toBe(false);
      expect(settings.sortOrder).toBe('dueDate');
    });

    it('should create settings with partial custom values', () => {
      // Arrange
      const props = {
        defaultView: 'calendar' as ViewType,
        showCompletedTasks: false,
      };

      // Act
      const settings = ProjectSettings.create(props);

      // Assert
      expect(settings.defaultView).toBe('calendar');
      expect(settings.taskGrouping).toBeNull(); // Default
      expect(settings.showCompletedTasks).toBe(false);
      expect(settings.sortOrder).toBe('manual'); // Default
    });

    it('should accept all valid defaultView values', () => {
      const views: ViewType[] = ['kanban', 'list', 'calendar'];

      views.forEach((view) => {
        const settings = ProjectSettings.create({ defaultView: view });
        expect(settings.defaultView).toBe(view);
      });
    });

    it('should accept all valid taskGrouping values', () => {
      const groupings: GroupingType[] = ['status', 'priority', 'dueDate', null];

      groupings.forEach((grouping) => {
        const settings = ProjectSettings.create({ taskGrouping: grouping });
        expect(settings.taskGrouping).toBe(grouping);
      });
    });

    it('should accept all valid sortOrder values', () => {
      const orders: SortOrderType[] = [
        'manual',
        'createdAt',
        'dueDate',
        'priority',
      ];

      orders.forEach((order) => {
        const settings = ProjectSettings.create({ sortOrder: order });
        expect(settings.sortOrder).toBe(order);
      });
    });
  });

  describe('immutability', () => {
    it('should be immutable - cannot change properties directly', () => {
      // Arrange
      const settings = ProjectSettings.create({
        defaultView: 'kanban',
        taskGrouping: 'status',
      });

      // Act & Assert - properties should be readonly
      expect(() => {
        // @ts-expect-error - testing immutability
        settings.defaultView = 'list';
      }).toThrow();
    });

    it('should create new instance when updating values', () => {
      // Arrange
      const originalSettings = ProjectSettings.create({
        defaultView: 'kanban',
        showCompletedTasks: true,
      });

      // Act
      const newSettings = originalSettings.withDefaultView('list');

      // Assert
      expect(newSettings).not.toBe(originalSettings);
      expect(originalSettings.defaultView).toBe('kanban');
      expect(newSettings.defaultView).toBe('list');
      expect(newSettings.showCompletedTasks).toBe(true); // Other properties preserved
    });
  });

  describe('withDefaultView', () => {
    it('should return new instance with updated defaultView', () => {
      // Arrange
      const settings = ProjectSettings.create({
        defaultView: 'kanban',
        taskGrouping: 'status',
        showCompletedTasks: false,
        sortOrder: 'priority',
      });

      // Act
      const newSettings = settings.withDefaultView('list');

      // Assert
      expect(newSettings).not.toBe(settings);
      expect(newSettings.defaultView).toBe('list');
      expect(newSettings.taskGrouping).toBe('status');
      expect(newSettings.showCompletedTasks).toBe(false);
      expect(newSettings.sortOrder).toBe('priority');
    });
  });

  describe('withTaskGrouping', () => {
    it('should return new instance with updated taskGrouping', () => {
      // Arrange
      const settings = ProjectSettings.create({
        taskGrouping: null,
      });

      // Act
      const newSettings = settings.withTaskGrouping('priority');

      // Assert
      expect(newSettings).not.toBe(settings);
      expect(newSettings.taskGrouping).toBe('priority');
    });

    it('should allow setting taskGrouping to null', () => {
      // Arrange
      const settings = ProjectSettings.create({
        taskGrouping: 'status',
      });

      // Act
      const newSettings = settings.withTaskGrouping(null);

      // Assert
      expect(newSettings.taskGrouping).toBeNull();
    });
  });

  describe('withShowCompletedTasks', () => {
    it('should return new instance with updated showCompletedTasks', () => {
      // Arrange
      const settings = ProjectSettings.create({
        showCompletedTasks: true,
      });

      // Act
      const newSettings = settings.withShowCompletedTasks(false);

      // Assert
      expect(newSettings).not.toBe(settings);
      expect(newSettings.showCompletedTasks).toBe(false);
    });
  });

  describe('withSortOrder', () => {
    it('should return new instance with updated sortOrder', () => {
      // Arrange
      const settings = ProjectSettings.create({
        sortOrder: 'manual',
      });

      // Act
      const newSettings = settings.withSortOrder('createdAt');

      // Assert
      expect(newSettings).not.toBe(settings);
      expect(newSettings.sortOrder).toBe('createdAt');
    });
  });

  describe('equals', () => {
    it('should return true for settings with same values', () => {
      // Arrange
      const settings1 = ProjectSettings.create({
        defaultView: 'list',
        taskGrouping: 'status',
        showCompletedTasks: false,
        sortOrder: 'priority',
      });

      const settings2 = ProjectSettings.create({
        defaultView: 'list',
        taskGrouping: 'status',
        showCompletedTasks: false,
        sortOrder: 'priority',
      });

      // Act & Assert
      expect(settings1.equals(settings2)).toBe(true);
    });

    it('should return false for settings with different values', () => {
      // Arrange
      const settings1 = ProjectSettings.create({
        defaultView: 'list',
      });

      const settings2 = ProjectSettings.create({
        defaultView: 'kanban',
      });

      // Act & Assert
      expect(settings1.equals(settings2)).toBe(false);
    });

    it('should return false when comparing with null', () => {
      // Arrange
      const settings = ProjectSettings.create({});

      // Act & Assert
      expect(settings.equals(null as any)).toBe(false);
    });
  });

  describe('toJSON', () => {
    it('should serialize to JSON', () => {
      // Arrange
      const settings = ProjectSettings.create({
        defaultView: 'calendar',
        taskGrouping: 'dueDate',
        showCompletedTasks: false,
        sortOrder: 'createdAt',
      });

      // Act
      const json = settings.toJSON();

      // Assert
      expect(json).toEqual({
        defaultView: 'calendar',
        taskGrouping: 'dueDate',
        showCompletedTasks: false,
        showSubtasks: false,
        sortOrder: 'createdAt',
      });
    });
  });

  describe('fromJSON', () => {
    it('should deserialize from JSON', () => {
      // Arrange
      const json = {
        defaultView: 'list' as ViewType,
        taskGrouping: 'priority' as GroupingType,
        showCompletedTasks: false,
        sortOrder: 'dueDate' as SortOrderType,
      };

      // Act
      const settings = ProjectSettings.fromJSON(json);

      // Assert
      expect(settings.defaultView).toBe('list');
      expect(settings.taskGrouping).toBe('priority');
      expect(settings.showCompletedTasks).toBe(false);
      expect(settings.sortOrder).toBe('dueDate');
    });

    it('should use defaults for missing properties in JSON', () => {
      // Arrange
      const json = {
        defaultView: 'calendar' as ViewType,
      };

      // Act
      const settings = ProjectSettings.fromJSON(json);

      // Assert
      expect(settings.defaultView).toBe('calendar');
      expect(settings.taskGrouping).toBeNull();
      expect(settings.showCompletedTasks).toBe(true);
      expect(settings.sortOrder).toBe('manual');
    });
  });
});
