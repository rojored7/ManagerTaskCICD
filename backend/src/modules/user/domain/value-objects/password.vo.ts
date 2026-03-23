import { Result } from '../../../common/core/result';
import * as bcrypt from 'bcrypt';

export class Password {
  private readonly _value: string;
  private readonly _isHashed: boolean;

  private constructor(value: string, isHashed: boolean) {
    this._value = value;
    this._isHashed = isHashed;
    Object.freeze(this);
  }

  get value(): string {
    return this._value;
  }

  public static create(password: string): Result<Password> {
    if (!password || password.length < 6) {
      return Result.fail<Password>(
        'Password must be at least 6 characters long',
      );
    }

    if (password.length > 100) {
      return Result.fail<Password>('Password must be less than 100 characters');
    }

    if (!this.isStrongPassword(password)) {
      return Result.fail<Password>(
        'Password must contain at least one uppercase letter, one lowercase letter, and one number',
      );
    }

    return Result.ok<Password>(new Password(password, false));
  }

  public static createHashed(hashedPassword: string): Result<Password> {
    if (!hashedPassword || hashedPassword.length === 0) {
      return Result.fail<Password>('Hashed password cannot be empty');
    }

    return Result.ok<Password>(new Password(hashedPassword, true));
  }

  private static isStrongPassword(password: string): boolean {
    const hasUpperCase = /[A-Z]/.test(password);
    const hasLowerCase = /[a-z]/.test(password);
    const hasNumbers = /\d/.test(password);

    return hasUpperCase && hasLowerCase && hasNumbers;
  }

  public async getHashedValue(): Promise<string> {
    if (this._isHashed) {
      return this._value;
    }

    const salt = await bcrypt.genSalt(10);
    return await bcrypt.hash(this._value, salt);
  }

  public async comparePassword(
    plainTextPassword: string,
    hashedPassword: string,
  ): Promise<boolean> {
    return await bcrypt.compare(plainTextPassword, hashedPassword);
  }


  public async compare(plainTextPassword: string): Promise<boolean> {
    if (!this._isHashed) {
      throw new Error('Cannot compare with a non-hashed password');
    }
    return await bcrypt.compare(plainTextPassword, this._value);
  }
  public equals(password: Password): boolean {
    if (!password) return false;
    return this._value === password.value;
  }
}
