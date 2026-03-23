import { ValueObject } from '@/common/domain/value-object';
import { Result } from '@/common/core/result';
import * as bcrypt from 'bcrypt';

interface PasswordProps {
  value: string;
  hashed?: boolean;
}

export class Password extends ValueObject<PasswordProps> {
  private static readonly MIN_LENGTH = 8;
  private static readonly SALT_ROUNDS = 12;

  get value(): string {
    return this.props.value;
  }

  private constructor(props: PasswordProps) {
    super(props);
  }

  public static create(password: string): Result<Password> {
    if (!password || password.length < this.MIN_LENGTH) {
      return Result.fail<Password>(`Password must be at least ${this.MIN_LENGTH} characters`);
    }

    if (!/[A-Z]/.test(password)) {
      return Result.fail<Password>('Password must contain at least one uppercase letter');
    }

    if (!/[a-z]/.test(password)) {
      return Result.fail<Password>('Password must contain at least one lowercase letter');
    }

    if (!/[0-9]/.test(password)) {
      return Result.fail<Password>('Password must contain at least one number');
    }

    return Result.ok<Password>(new Password({ value: password, hashed: false }));
  }

  public async getHashedValue(): Promise<string> {
    if (this.props.hashed) {
      return this.props.value;
    }
    return await bcrypt.hash(this.props.value, Password.SALT_ROUNDS);
  }

  public async comparePassword(plainText: string, hashed: string): Promise<boolean> {
    return await bcrypt.compare(plainText, hashed);
  }

  public static createHashed(hashedPassword: string): Result<Password> {
    return Result.ok<Password>(new Password({ value: hashedPassword, hashed: true }));
  }
}