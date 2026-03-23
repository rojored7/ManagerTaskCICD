import * as bcrypt from 'bcrypt';
import { ValueObject } from '@common/domain/value-object';

export interface PasswordStrength {
  score: number; // 0-4 (very weak to very strong)
  feedback: string[];
  isValid: boolean;
}

export class Password extends ValueObject<string> {
  private readonly hashedValue: string;
  private static readonly BCRYPT_ROUNDS = parseInt(process.env.BCRYPT_ROUNDS || '12', 10);

  private constructor(hashedValue: string) {
    super();
    this.hashedValue = hashedValue;
  }

  /**
   * Creates a new Password value object from a plain text password
   * @param plainPassword The plain text password
   * @returns A Promise that resolves to a new Password instance
   * @throws Error if the password doesn't meet complexity requirements
   */
  public static async create(plainPassword: string): Promise<Password> {
    Password.validateComplexity(plainPassword);
    const hashedValue = await bcrypt.hash(plainPassword, Password.BCRYPT_ROUNDS);
    return new Password(hashedValue);
  }

  /**
   * Creates a Password instance from an already hashed password
   * Used when loading from database
   * @param hashedPassword The hashed password string
   * @returns A new Password instance
   */
  public static fromHash(hashedPassword: string): Password {
    if (!hashedPassword || hashedPassword.length === 0) {
      throw new Error('Hashed password cannot be empty');
    }
    return new Password(hashedPassword);
  }

  /**
   * Validates password complexity requirements
   * @param plainPassword The password to validate
   * @throws Error if password doesn't meet requirements
   */
  private static validateComplexity(plainPassword: string): void {
    if (!plainPassword || plainPassword.length === 0) {
      throw new Error('Password cannot be empty');
    }

    const errors: string[] = [];

    // Length requirement
    if (plainPassword.length < 8) {
      errors.push('Password must be at least 8 characters long');
    }

    if (plainPassword.length > 128) {
      errors.push('Password cannot exceed 128 characters');
    }

    // Uppercase letter requirement
    if (!/[A-Z]/.test(plainPassword)) {
      errors.push('Password must contain at least one uppercase letter');
    }

    // Lowercase letter requirement
    if (!/[a-z]/.test(plainPassword)) {
      errors.push('Password must contain at least one lowercase letter');
    }

    // Number requirement
    if (!/[0-9]/.test(plainPassword)) {
      errors.push('Password must contain at least one number');
    }

    // Special character requirement
    if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(plainPassword)) {
      errors.push('Password must contain at least one special character');
    }

    // Check for common passwords
    if (Password.isCommonPassword(plainPassword)) {
      errors.push('This password is too common. Please choose a more unique password');
    }

    // Check for sequential characters
    if (Password.hasSequentialCharacters(plainPassword)) {
      errors.push('Password should not contain sequential characters (e.g., 123, abc)');
    }

    if (errors.length > 0) {
      throw new Error(`Password validation failed: ${errors.join(', ')}`);
    }
  }

  /**
   * Checks if the password is in a list of common passwords
   * @param password The password to check
   * @returns true if the password is common
   */
  private static isCommonPassword(password: string): boolean {
    const commonPasswords = [
      'password',
      '12345678',
      'qwerty',
      'abc123',
      'password123',
      'admin',
      'letmein',
      'welcome',
      'monkey',
      '1234567890',
      'qwertyuiop',
      'Password1',
      'Password123',
      'password1',
      'welcome123',
    ];

    const lowerPassword = password.toLowerCase();
    return commonPasswords.some(common => lowerPassword === common.toLowerCase());
  }

  /**
   * Checks for sequential characters in password
   * @param password The password to check
   * @returns true if sequential characters are found
   */
  private static hasSequentialCharacters(password: string): boolean {
    const sequences = [
      'abc', 'bcd', 'cde', 'def', 'efg', 'fgh', 'ghi', 'hij', 'ijk', 'jkl',
      'klm', 'lmn', 'mno', 'nop', 'opq', 'pqr', 'qrs', 'rst', 'stu', 'tuv',
      'uvw', 'vwx', 'wxy', 'xyz', '123', '234', '345', '456', '567', '678',
      '789', '890', '321', '432', '543', '654', '765', '876', '987', '098',
    ];

    const lowerPassword = password.toLowerCase();
    return sequences.some(seq => lowerPassword.includes(seq));
  }

  /**
   * Calculates password strength
   * @param plainPassword The password to analyze
   * @returns PasswordStrength object with score and feedback
   */
  public static calculateStrength(plainPassword: string): PasswordStrength {
    let score = 0;
    const feedback: string[] = [];

    // Length scoring
    if (plainPassword.length >= 8) score++;
    if (plainPassword.length >= 12) score++;
    if (plainPassword.length >= 16) score++;

    // Character variety scoring
    if (/[a-z]/.test(plainPassword)) score++;
    if (/[A-Z]/.test(plainPassword)) score++;
    if (/[0-9]/.test(plainPassword)) score++;
    if (/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(plainPassword)) score++;

    // Penalty for common passwords
    if (Password.isCommonPassword(plainPassword)) {
      score = Math.max(0, score - 2);
      feedback.push('Avoid common passwords');
    }

    // Penalty for sequential characters
    if (Password.hasSequentialCharacters(plainPassword)) {
      score = Math.max(0, score - 1);
      feedback.push('Avoid sequential characters');
    }

    // Normalize score to 0-4 range
    score = Math.min(4, Math.floor(score / 2));

    // Generate feedback based on score
    if (score === 0) {
      feedback.push('Very weak password');
    } else if (score === 1) {
      feedback.push('Weak password');
    } else if (score === 2) {
      feedback.push('Fair password');
    } else if (score === 3) {
      feedback.push('Strong password');
    } else {
      feedback.push('Very strong password');
    }

    // Provide specific improvement suggestions
    if (plainPassword.length < 12) {
      feedback.push('Consider using a longer password');
    }
    if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(plainPassword)) {
      feedback.push('Add special characters for better security');
    }

    return {
      score,
      feedback,
      isValid: score >= 2, // Minimum acceptable strength
    };
  }

  /**
   * Compares a plain text password with the hashed password
   * @param plainPassword The plain text password to compare
   * @returns A Promise that resolves to true if passwords match, false otherwise
   */
  public async compare(plainPassword: string): Promise<boolean> {
    try {
      return await bcrypt.compare(plainPassword, this.hashedValue);
    } catch (error) {
      console.error('Error comparing passwords:', error);
      return false;
    }
  }

  /**
   * Returns the hashed value of the password
   * @returns The hashed password string
   */
  public getHashedValue(): string {
    return this.hashedValue;
  }

  /**
   * Checks if this password equals another
   * Note: This compares the hashed values, not the plain text
   * @param other The other Password to compare
   * @returns true if the hashed values are equal
   */
  public equals(other: Password): boolean {
    if (!other) return false;
    return this.hashedValue === other.hashedValue;
  }

  protected getEqualityComponents(): any[] {
    return [this.hashedValue];
  }

  /**
   * Returns a string representation (for debugging purposes only)
   * @returns A masked string
   */
  public toString(): string {
    return '********';
  }
}