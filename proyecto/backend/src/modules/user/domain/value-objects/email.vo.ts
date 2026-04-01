import { Result } from '../../../common/core/result';

export class Email {
  private readonly _value: string;

  private constructor(value: string) {
    this._value = value;
    Object.freeze(this);
  }

  get value(): string {
    return this._value;
  }

  public static create(email: string): Result<Email> {
    if (!email || email.trim().length === 0) {
      return Result.fail<Email>('Email address cannot be empty');
    }

    // Trim before validation
    const trimmedEmail = email.trim().toLowerCase();

    if (!this.isValidEmail(trimmedEmail)) {
      return Result.fail<Email>('Invalid email format');
    }

    return Result.ok<Email>(new Email(trimmedEmail));
  }

  private static isValidEmail(email: string): boolean {
    // Strict email validation:
    // - No leading/trailing dots in local part
    // - No consecutive dots in local part
    // - Valid local part: alphanumeric + ._-+ (not consecutive for dots)
    // - Valid domain: alphanumeric + .- (not consecutive)
    // - TLD must be at least 2 chars
    const emailRegex =
      /^[a-zA-Z0-9]+([._+-][a-zA-Z0-9]+)*@[a-zA-Z0-9]+([.-][a-zA-Z0-9]+)*\.[a-zA-Z]{2,}$/;
    return emailRegex.test(email);
  }

  public equals(email: Email): boolean {
    if (!email) return false;
    return this._value === email.value;
  }

  public toString(): string {
    return this._value;
  }
}
