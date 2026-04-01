import { v4 as uuidv4 } from 'uuid';
import { ProjectSettings } from '../value-objects/project-settings.vo';

export interface ProjectProps {
  id?: string;
  name: string;
  description?: string | null;
  color?: string;
  icon?: string | null;
  userId: string;
  isArchived?: boolean;
  settings?: ProjectSettings;
  createdAt?: Date;
  updatedAt?: Date;
}

export class Project {
  private _id: string;
  private _name: string;
  private _description: string | null;
  private _color: string;
  private _icon: string | null;
  private readonly _userId: string;
  private _isArchived: boolean;
  private _settings: ProjectSettings;
  private readonly _createdAt: Date;
  private _updatedAt: Date;

  private constructor(
    id: string,
    name: string,
    description: string | null,
    color: string,
    icon: string | null,
    userId: string,
    isArchived: boolean,
    settings: ProjectSettings,
    createdAt: Date,
    updatedAt: Date,
  ) {
    this._id = id;
    this._name = name;
    this._description = description;
    this._color = color;
    this._icon = icon;
    this._userId = userId;
    this._isArchived = isArchived;
    this._settings = settings;
    this._createdAt = createdAt;
    this._updatedAt = updatedAt;
  }

  static create(props: ProjectProps): Project {
    // Validate required fields
    if (!props.userId || props.userId.trim() === '') {
      throw new Error('User ID is required');
    }

    // Validate and set name
    const name = props.name?.trim();
    if (!name) {
      throw new Error('Project name is required');
    }
    if (name.length < 2 || name.length > 100) {
      throw new Error('Project name must be between 2 and 100 characters');
    }

    // Validate and set description
    let description = props.description?.trim() || null;
    if (description !== null) {
      if (description === '') {
        description = null;
      } else if (description.length > 1000) {
        throw new Error('Project description cannot exceed 1000 characters');
      } else {
        // Sanitize HTML in description
        description = Project.sanitizeHtml(description);
      }
    }

    // Validate and set color
    let color = props.color || '#4F46E5'; // Default indigo color
    if (!Project.isValidHexColor(color)) {
      throw new Error('Invalid color format. Must be hex color code');
    }
    color = color.toUpperCase();

    // Set icon
    const icon = props.icon?.trim() || null;

    // Set other properties
    const id = props.id || uuidv4();
    const isArchived = props.isArchived ?? false;
    const settings = props.settings || ProjectSettings.create({});
    const createdAt = props.createdAt || new Date();
    const updatedAt = props.updatedAt || new Date();

    return new Project(
      id,
      name,
      description,
      color,
      icon === '' ? null : icon,
      props.userId,
      isArchived,
      settings,
      createdAt,
      updatedAt,
    );
  }

  // Getters
  get id(): string {
    return this._id;
  }

  get name(): string {
    return this._name;
  }

  get description(): string | null {
    return this._description;
  }

  get color(): string {
    return this._color;
  }

  get icon(): string | null {
    return this._icon;
  }

  get userId(): string {
    return this._userId;
  }

  get isArchived(): boolean {
    return this._isArchived;
  }

  get settings(): ProjectSettings {
    return this._settings;
  }

  get createdAt(): Date {
    return this._createdAt;
  }

  get updatedAt(): Date {
    return this._updatedAt;
  }

  // Business Methods
  archive(): void {
    this._isArchived = true;
    this.updateTimestamp();
  }

  unarchive(): void {
    this._isArchived = false;
    this.updateTimestamp();
  }

  updateName(name: string): void {
    this.validateModification();

    const trimmedName = name?.trim();
    if (!trimmedName) {
      throw new Error('Project name is required');
    }
    if (trimmedName.length < 2 || trimmedName.length > 100) {
      throw new Error('Project name must be between 2 and 100 characters');
    }

    this._name = trimmedName;
    this.updateTimestamp();
  }

  updateDescription(description: string): void {
    this.validateModification();

    const trimmedDescription = description?.trim() || '';

    if (trimmedDescription === '') {
      this._description = null;
    } else {
      if (trimmedDescription.length > 1000) {
        throw new Error('Project description cannot exceed 1000 characters');
      }
      this._description = Project.sanitizeHtml(trimmedDescription);
    }

    this.updateTimestamp();
  }

  updateColor(color: string): void {
    this.validateModification();

    if (!Project.isValidHexColor(color)) {
      throw new Error('Invalid color format. Must be hex color code');
    }

    this._color = color.toUpperCase();
    this.updateTimestamp();
  }

  updateIcon(icon: string): void {
    this.validateModification();

    const trimmedIcon = icon?.trim() || '';
    this._icon = trimmedIcon === '' ? null : trimmedIcon;
    this.updateTimestamp();
  }

  updateSettings(settings: ProjectSettings): void {
    this.validateModification();

    this._settings = settings;
    this.updateTimestamp();
  }

  canBeModified(): boolean {
    return !this._isArchived;
  }

  // Private helper methods
  private validateModification(): void {
    if (this._isArchived) {
      throw new Error('Cannot modify archived project');
    }
  }

  private updateTimestamp(): void {
    this._updatedAt = new Date();
  }

  private static isValidHexColor(color: string): boolean {
    const hexColorRegex = /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/;
    return hexColorRegex.test(color);
  }

  private static sanitizeHtml(html: string): string {
    // Basic HTML sanitization - remove script tags and dangerous attributes
    // In production, use a proper library like DOMPurify
    let sanitized = html.replace(
      /<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi,
      '',
    );
    sanitized = sanitized.replace(/on\w+\s*=\s*"[^"]*"/gi, '');
    sanitized = sanitized.replace(/on\w+\s*=\s*'[^']*'/gi, '');

    // Preserve safe tags like <b>, <i>, <strong>, <em>, etc.
    return sanitized;
  }
}
