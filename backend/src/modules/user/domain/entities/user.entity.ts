import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  BeforeInsert,
  BeforeUpdate,
} from 'typeorm';
import { Email } from '../value-objects/email.vo';

export enum SubscriptionPlan {
  FREE = 'FREE',
  PREMIUM = 'PREMIUM',
  BUSINESS = 'BUSINESS'
}

export interface UserPreferences {
  theme?: 'light' | 'dark' | 'system';
  notifications?: {
    email?: boolean;
    push?: boolean;
    taskReminders?: boolean;
    dailyDigest?: boolean;
    weeklyReport?: boolean;
  };
  dateFormat?: string;
  timeFormat?: '12' | '24';
  weekStartDay?: 0 | 1 | 2 | 3 | 4 | 5 | 6; // 0 = Sunday, 1 = Monday, etc.
  defaultView?: 'list' | 'board' | 'calendar';
}

@Entity('users', { schema: 'user_management' })
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({
    type: 'varchar',
    unique: true,
    transformer: {
      to: (email: Email): string | null => {
        return email ? email.getValue() : null;
      },
      from: (value: string): Email | null => {
        return value ? Email.create(value) : null;
      }
    }
  })
  email: Email;

  @Column({ type: 'varchar', length: 255 })
  password: string; // Already hashed by Password value object

  @Column({ type: 'varchar', length: 100 })
  firstName: string;

  @Column({ type: 'varchar', length: 100 })
  lastName: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  avatar?: string;

  @Column({ type: 'boolean', default: false })
  isEmailVerified: boolean;

  @Column({
    type: 'enum',
    enum: SubscriptionPlan,
    default: SubscriptionPlan.FREE
  })
  subscriptionPlan: SubscriptionPlan;

  @Column({ type: 'varchar', length: 10, default: 'en' })
  language: string;

  @Column({ type: 'varchar', length: 50, default: 'UTC' })
  timezone: string;

  @Column({ type: 'bigint', default: 0 })
  storageUsed: number;

  @Column({ type: 'jsonb', nullable: true })
  preferences?: UserPreferences;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;

  @DeleteDateColumn({ type: 'timestamptz', nullable: true })
  deletedAt?: Date;

  @Column({ type: 'timestamptz', nullable: true })
  lastLogin?: Date;

  @Column({ type: 'int', default: 0 })
  loginAttempts: number;

  @Column({ type: 'timestamptz', nullable: true })
  lockedUntil?: Date;

  @Column({ type: 'varchar', length: 255, nullable: true })
  emailVerificationToken?: string;

  @Column({ type: 'timestamptz', nullable: true })
  emailVerificationExpires?: Date;

  @Column({ type: 'varchar', length: 255, nullable: true })
  passwordResetToken?: string;

  @Column({ type: 'timestamptz', nullable: true })
  passwordResetExpires?: Date;

  @Column({ type: 'varchar', array: true, nullable: true })
  refreshTokens?: string[];

  // Business Methods

  /**
   * Check if user can create more tasks based on subscription plan
   */
  canCreateMoreTasks(currentTaskCount: number): boolean {
    const limits = {
      [SubscriptionPlan.FREE]: 100,
      [SubscriptionPlan.PREMIUM]: 1000,
      [SubscriptionPlan.BUSINESS]: Infinity
    };
    return currentTaskCount < limits[this.subscriptionPlan];
  }

  /**
   * Get storage limit based on subscription plan
   */
  getStorageLimit(): number {
    const limits = {
      [SubscriptionPlan.FREE]: 5 * 1024 * 1024 * 1024, // 5GB
      [SubscriptionPlan.PREMIUM]: 50 * 1024 * 1024 * 1024, // 50GB
      [SubscriptionPlan.BUSINESS]: 500 * 1024 * 1024 * 1024 // 500GB
    };
    return limits[this.subscriptionPlan];
  }

  /**
   * Check if user has available storage
   */
  hasStorageAvailable(requiredBytes: number): boolean {
    return (Number(this.storageUsed) + requiredBytes) <= this.getStorageLimit();
  }

  /**
   * Get maximum number of projects for subscription plan
   */
  getMaxProjects(): number {
    const limits = {
      [SubscriptionPlan.FREE]: 3,
      [SubscriptionPlan.PREMIUM]: 20,
      [SubscriptionPlan.BUSINESS]: Infinity
    };
    return limits[this.subscriptionPlan];
  }

  /**
   * Get maximum team members for subscription plan
   */
  getMaxTeamMembers(): number {
    const limits = {
      [SubscriptionPlan.FREE]: 1,
      [SubscriptionPlan.PREMIUM]: 10,
      [SubscriptionPlan.BUSINESS]: 100
    };
    return limits[this.subscriptionPlan];
  }

  /**
   * Check if account is locked due to failed login attempts
   */
  isAccountLocked(): boolean {
    if (!this.lockedUntil) {
      return false;
    }
    return this.lockedUntil > new Date();
  }

  /**
   * Lock account after too many failed login attempts
   */
  lockAccount(durationMinutes: number = 30): void {
    const lockUntil = new Date();
    lockUntil.setMinutes(lockUntil.getMinutes() + durationMinutes);
    this.lockedUntil = lockUntil;
  }

  /**
   * Reset login attempts after successful login
   */
  resetLoginAttempts(): void {
    this.loginAttempts = 0;
    this.lockedUntil = undefined;
  }

  /**
   * Increment login attempts
   */
  incrementLoginAttempts(): void {
    this.loginAttempts++;
    if (this.loginAttempts >= 5) {
      this.lockAccount();
    }
  }

  /**
   * Update last login timestamp
   */
  updateLastLogin(): void {
    this.lastLogin = new Date();
    this.resetLoginAttempts();
  }

  /**
   * Get full name of the user
   */
  getFullName(): string {
    return `${this.firstName} ${this.lastName}`.trim();
  }

  /**
   * Get display name (first name or email if name not available)
   */
  getDisplayName(): string {
    if (this.firstName) {
      return this.firstName;
    }
    return this.email ? this.email.getLocalPart() : 'User';
  }

  /**
   * Check if email verification token is valid
   */
  isEmailVerificationTokenValid(): boolean {
    if (!this.emailVerificationToken || !this.emailVerificationExpires) {
      return false;
    }
    return this.emailVerificationExpires > new Date();
  }

  /**
   * Check if password reset token is valid
   */
  isPasswordResetTokenValid(): boolean {
    if (!this.passwordResetToken || !this.passwordResetExpires) {
      return false;
    }
    return this.passwordResetExpires > new Date();
  }

  /**
   * Set email verification token
   */
  setEmailVerificationToken(token: string, expiresInHours: number = 24): void {
    this.emailVerificationToken = token;
    const expires = new Date();
    expires.setHours(expires.getHours() + expiresInHours);
    this.emailVerificationExpires = expires;
  }

  /**
   * Set password reset token
   */
  setPasswordResetToken(token: string, expiresInHours: number = 1): void {
    this.passwordResetToken = token;
    const expires = new Date();
    expires.setHours(expires.getHours() + expiresInHours);
    this.passwordResetExpires = expires;
  }

  /**
   * Clear email verification token
   */
  clearEmailVerificationToken(): void {
    this.emailVerificationToken = undefined;
    this.emailVerificationExpires = undefined;
  }

  /**
   * Clear password reset token
   */
  clearPasswordResetToken(): void {
    this.passwordResetToken = undefined;
    this.passwordResetExpires = undefined;
  }

  /**
   * Verify email
   */
  verifyEmail(): void {
    this.isEmailVerified = true;
    this.clearEmailVerificationToken();
  }

  /**
   * Add refresh token
   */
  addRefreshToken(token: string): void {
    if (!this.refreshTokens) {
      this.refreshTokens = [];
    }
    // Keep only the last 5 refresh tokens
    if (this.refreshTokens.length >= 5) {
      this.refreshTokens.shift();
    }
    this.refreshTokens.push(token);
  }

  /**
   * Remove refresh token
   */
  removeRefreshToken(token: string): void {
    if (!this.refreshTokens) {
      return;
    }
    this.refreshTokens = this.refreshTokens.filter(t => t !== token);
  }

  /**
   * Clear all refresh tokens
   */
  clearRefreshTokens(): void {
    this.refreshTokens = [];
  }

  /**
   * Check if refresh token exists
   */
  hasRefreshToken(token: string): boolean {
    if (!this.refreshTokens) {
      return false;
    }
    return this.refreshTokens.includes(token);
  }

  @BeforeInsert()
  @BeforeUpdate()
  validateEmail(): void {
    if (!this.email) {
      throw new Error('Email is required');
    }
  }
}