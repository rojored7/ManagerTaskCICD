import { Tag } from './tag.vo';

describe('Tag Value Object', () => {
  describe('create', () => {
    it('should create a tag with valid name', () => {
      // Act
      const tag = Tag.create('important');

      // Assert
      expect(tag.name).toBe('important');
      expect(tag.color).toBeNull();
    });

    it('should create a tag with name and color', () => {
      // Act
      const tag = Tag.create('urgent', '#FF0000');

      // Assert
      expect(tag.name).toBe('urgent');
      expect(tag.color).toBe('#FF0000');
    });

    it('should fail when name is empty', () => {
      // Act & Assert
      expect(() => Tag.create('')).toThrow('Tag name is required');
    });

    it('should fail when name is too short', () => {
      // Act & Assert
      expect(() => Tag.create('ab')).toThrow(
        'Tag name must be between 3 and 30 characters',
      );
    });

    it('should fail when name is too long', () => {
      // Act & Assert
      const longName = 'a'.repeat(31);
      expect(() => Tag.create(longName)).toThrow(
        'Tag name must be between 3 and 30 characters',
      );
    });

    it('should fail when name contains invalid characters', () => {
      // Act & Assert
      expect(() => Tag.create('tag@123')).toThrow(
        'Tag name can only contain letters, numbers, and hyphens',
      );
      expect(() => Tag.create('tag#test')).toThrow(
        'Tag name can only contain letters, numbers, and hyphens',
      );
      expect(() => Tag.create('tag space')).toThrow(
        'Tag name can only contain letters, numbers, and hyphens',
      );
    });

    it('should allow valid tag names with letters, numbers and hyphens', () => {
      // Act & Assert
      expect(Tag.create('bug-fix').name).toBe('bug-fix');
      expect(Tag.create('v2-release').name).toBe('v2-release');
      expect(Tag.create('priority-1').name).toBe('priority-1');
      expect(Tag.create('test123').name).toBe('test123');
    });

    it('should fail when color is invalid hex format', () => {
      // Act & Assert
      expect(() => Tag.create('important', 'red')).toThrow(
        'Color must be a valid hex color code',
      );
      expect(() => Tag.create('important', '#FF')).toThrow(
        'Color must be a valid hex color code',
      );
      expect(() => Tag.create('important', '#GGGGGG')).toThrow(
        'Color must be a valid hex color code',
      );
      expect(() => Tag.create('important', '123456')).toThrow(
        'Color must be a valid hex color code',
      );
    });

    it('should accept valid hex color codes', () => {
      // Act & Assert
      expect(Tag.create('urgent', '#FF0000').color).toBe('#FF0000');
      expect(Tag.create('important', '#ff0000').color).toBe('#ff0000');
      expect(Tag.create('bug', '#F00').color).toBe('#F00');
      expect(Tag.create('feature', '#00FF00').color).toBe('#00FF00');
    });

    it('should allow null color', () => {
      // Act
      const tag = Tag.create('important', null);

      // Assert
      expect(tag.color).toBeNull();
    });
  });

  describe('equals', () => {
    it('should return true for tags with same name', () => {
      // Arrange
      const tag1 = Tag.create('important');
      const tag2 = Tag.create('important');

      // Assert
      expect(tag1.equals(tag2)).toBe(true);
    });

    it('should return true for tags with same name but different colors', () => {
      // Arrange
      const tag1 = Tag.create('important', '#FF0000');
      const tag2 = Tag.create('important', '#00FF00');

      // Assert
      expect(tag1.equals(tag2)).toBe(true);
    });

    it('should return false for tags with different names', () => {
      // Arrange
      const tag1 = Tag.create('important');
      const tag2 = Tag.create('urgent');

      // Assert
      expect(tag1.equals(tag2)).toBe(false);
    });
  });

  describe('toString', () => {
    it('should return the tag name', () => {
      // Arrange
      const tag = Tag.create('important', '#FF0000');

      // Assert
      expect(tag.toString()).toBe('important');
    });
  });

  describe('toJSON', () => {
    it('should serialize tag to JSON with color', () => {
      // Arrange
      const tag = Tag.create('important', '#FF0000');

      // Act
      const json = tag.toJSON();

      // Assert
      expect(json).toEqual({
        name: 'important',
        color: '#FF0000',
      });
    });

    it('should serialize tag to JSON without color', () => {
      // Arrange
      const tag = Tag.create('important');

      // Act
      const json = tag.toJSON();

      // Assert
      expect(json).toEqual({
        name: 'important',
        color: null,
      });
    });
  });

  describe('fromString', () => {
    it('should create tag from string', () => {
      // Act
      const tag = Tag.fromString('important');

      // Assert
      expect(tag.name).toBe('important');
      expect(tag.color).toBeNull();
    });

    it('should validate string when creating from string', () => {
      // Act & Assert
      expect(() => Tag.fromString('')).toThrow('Tag name is required');
      expect(() => Tag.fromString('ab')).toThrow(
        'Tag name must be between 3 and 30 characters',
      );
      expect(() => Tag.fromString('tag@test')).toThrow(
        'Tag name can only contain letters, numbers, and hyphens',
      );
    });
  });
});
