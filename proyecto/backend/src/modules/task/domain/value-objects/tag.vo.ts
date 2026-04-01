export interface TagProps {
  name: string;
  color?: string | null;
}

export class Tag {
  private static readonly NAME_MIN_LENGTH = 3;
  private static readonly NAME_MAX_LENGTH = 30;
  private static readonly NAME_PATTERN = /^[a-zA-Z0-9-]+$/;
  private static readonly HEX_COLOR_PATTERN =
    /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/;

  private constructor(
    private readonly _name: string,
    private readonly _color: string | null,
  ) {}

  static create(name: string, color?: string | null): Tag {
    this.validateName(name);
    this.validateColor(color);

    return new Tag(name, color || null);
  }

  static fromString(name: string): Tag {
    return this.create(name, null);
  }

  private static validateName(name: string): void {
    if (!name || name.trim().length === 0) {
      throw new Error('Tag name is required');
    }

    if (
      name.length < this.NAME_MIN_LENGTH ||
      name.length > this.NAME_MAX_LENGTH
    ) {
      throw new Error(
        `Tag name must be between ${this.NAME_MIN_LENGTH} and ${this.NAME_MAX_LENGTH} characters`,
      );
    }

    if (!this.NAME_PATTERN.test(name)) {
      throw new Error(
        'Tag name can only contain letters, numbers, and hyphens',
      );
    }
  }

  private static validateColor(color?: string | null): void {
    if (color === null || color === undefined) {
      return;
    }

    if (!this.HEX_COLOR_PATTERN.test(color)) {
      throw new Error('Color must be a valid hex color code');
    }
  }

  get name(): string {
    return this._name;
  }

  get color(): string | null {
    return this._color;
  }

  equals(other: Tag): boolean {
    return this._name === other._name;
  }

  toString(): string {
    return this._name;
  }

  toJSON(): { name: string; color: string | null } {
    return {
      name: this._name,
      color: this._color,
    };
  }
}
