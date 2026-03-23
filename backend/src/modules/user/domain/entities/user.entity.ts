import { Entity } from '@/common/domain/entity';
import { Result } from '@/common/core/result';
import { Email } from '../value-objects/email.vo';
import { Password } from '../value-objects/password.vo';

interface UserProps {
  email: Email;
  password: Password;
  name: string;
  isVerified: boolean;
  createdAt: Date;
  updatedAt: Date;
}

interface CreateUserProps {
  email: Email;
  password: Password;
  name: string;
}

export class User extends Entity<UserProps> {
  get email(): Email {
    return this.props.email;
  }

  get password(): Password {
    return this.props.password;
  }

  get name(): string {
    return this.props.name;
  }

  get isVerified(): boolean {
    return this.props.isVerified;
  }

  get createdAt(): Date {
    return this.props.createdAt;
  }

  get updatedAt(): Date {
    return this.props.updatedAt;
  }

  private constructor(props: UserProps, id?: string) {
    super(props, id);
  }

  public static create(props: CreateUserProps, id?: string): Result<User> {
    // Business rule: Name cannot be empty
    if (!props.name || props.name.trim().length === 0) {
      return Result.fail<User>('Name cannot be empty');
    }

    // Business rule: Name max 100 characters
    if (props.name.length > 100) {
      return Result.fail<User>('Name cannot exceed 100 characters');
    }

    const user = new User(
      {
        ...props,
        isVerified: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      id
    );

    return Result.ok<User>(user);
  }

  public verifyEmail(): void {
    this.props.isVerified = true;
    this.props.updatedAt = new Date();
  }

  public changePassword(newPassword: Password): void {
    this.props.password = newPassword;
    this.props.updatedAt = new Date();
  }
}