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

    if (!this.isValidEmail(email)) {
      return Result.fail<Email>('Invalid email format');
    }

    return Result.ok<Email>(new Email(email.toLowerCase().trim()));
  }

  private static isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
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
