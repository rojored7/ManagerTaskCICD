import { Result } from '../../../common/core/result';
import { Email } from '../value-objects/email.vo';
import { Password } from '../value-objects/password.vo';
import { v4 as uuidv4 } from 'uuid';

interface UserProps {
  email: Email;
  password: Password;
  name: string;
  id?: string;
  createdAt?: Date;
  updatedAt?: Date;
  isEmailVerified?: boolean;
  emailVerificationToken?: string;
  passwordResetToken?: string;
  passwordResetExpires?: Date;
}

export class User {
  private readonly _id: string;
  private _email: Email;
  private _password: Password;
  private _name: string;
  private _createdAt: Date;
  private _updatedAt: Date;
  private _isEmailVerified: boolean;
  private _emailVerificationToken?: string;
  private _passwordResetToken?: string;
  private _passwordResetExpires?: Date;

  private constructor(props: UserProps) {
    this._id = props.id || uuidv4();
    this._email = props.email;
    this._password = props.password;
    this._name = props.name;
    this._createdAt = props.createdAt || new Date();
    this._updatedAt = props.updatedAt || new Date();
    this._isEmailVerified = props.isEmailVerified || false;
    this._emailVerificationToken = props.emailVerificationToken;
    this._passwordResetToken = props.passwordResetToken;
    this._passwordResetExpires = props.passwordResetExpires;
  }

  get id(): string {
    return this._id;
  }

  get email(): Email {
    return this._email;
  }

  get password(): Password {
    return this._password;
  }

  get name(): string {
    return this._name;
  }

  get createdAt(): Date {
    return this._createdAt;
  }

  get updatedAt(): Date {
    return this._updatedAt;
  }

  get isEmailVerified(): boolean {
    return this._isEmailVerified;
  }

  get emailVerificationToken(): string | undefined {
    return this._emailVerificationToken;
  }

  get passwordResetToken(): string | undefined {
    return this._passwordResetToken;
  }

  get passwordResetExpires(): Date | undefined {
    return this._passwordResetExpires;
  }

  public static create(
    props: Omit<UserProps, 'id' | 'createdAt' | 'updatedAt'>,
  ): Result<User> {
    if (!props.name || props.name.trim().length === 0) {
      return Result.fail<User>('User name cannot be empty');
    }

    if (props.name.length > 100) {
      return Result.fail<User>('User name must be less than 100 characters');
    }

    // New users always start with unverified email
    const user = new User({
      ...props,
      name: props.name.trim(),
      isEmailVerified: false,
    });

    return Result.ok<User>(user);
  }

  public static reconstitute(props: UserProps): User {
    return new User(props);
  }

  public updateName(name: string): Result<void> {
    if (!name || name.trim().length === 0) {
      return Result.fail<void>('User name cannot be empty');
    }

    if (name.length > 100) {
      return Result.fail<void>('User name must be less than 100 characters');
    }

    this._name = name.trim();
    this._updatedAt = new Date();
    return Result.ok<void>();
  }

  public updateEmail(email: Email): Result<void> {
    this._email = email;
    this._isEmailVerified = false;
    this._updatedAt = new Date();
    return Result.ok<void>();
  }

  public updatePassword(password: Password): Result<void> {
    this._password = password;
    this._passwordResetToken = undefined;
    this._passwordResetExpires = undefined;
    this._updatedAt = new Date();
    return Result.ok<void>();
  }

  public verifyEmail(): void {
    this._isEmailVerified = true;
    this._emailVerificationToken = undefined;
    this._updatedAt = new Date();
  }

  public generateEmailVerificationToken(): string {
    this._emailVerificationToken = uuidv4();
    this._updatedAt = new Date();
    return this._emailVerificationToken;
  }

  public generatePasswordResetToken(): string {
    this._passwordResetToken = uuidv4();
    this._passwordResetExpires = new Date(Date.now() + 3600000); // 1 hour
    this._updatedAt = new Date();
    return this._passwordResetToken;
  }

  public isPasswordResetTokenValid(token: string): boolean {
    if (!this._passwordResetToken || !this._passwordResetExpires) {
      return false;
    }

    return (
      this._passwordResetToken === token &&
      this._passwordResetExpires > new Date()
    );
  }
}
