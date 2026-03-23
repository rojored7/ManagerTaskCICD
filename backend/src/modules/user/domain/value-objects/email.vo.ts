import { ValueObject } from '@common/domain/value-object';

// List of common disposable email domains (can be extended)
const DISPOSABLE_EMAIL_DOMAINS = [
  'tempmail.com',
  '10minutemail.com',
  'guerrillamail.com',
  'mailinator.com',
  'throwaway.email',
  'yopmail.com',
  'tempmail.net',
  'temp-mail.org',
  'guerrillamail.net',
  'sharklasers.com',
  'grr.la',
  'guerrillamail.biz',
  'guerrillamail.de',
  'maildrop.cc',
  'trashmail.com',
  'fakeinbox.com',
  'temp-mail.ru',
  'tempinbox.com',
  'dispostable.com',
  'mailnesia.com',
];

export class Email extends ValueObject<string> {
  private readonly value: string;

  constructor(email: string) {
    super();
    this.validate(email);
    this.value = email.toLowerCase().trim();
  }

  private validate(email: string): void {
    if (!email || email.trim().length === 0) {
      throw new Error('Email cannot be empty');
    }

    // RFC 5322 regex for email validation (simplified version for practical use)
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

    if (!emailRegex.test(email)) {
      throw new Error('Invalid email format');
    }

    // Additional validation rules
    const parts = email.split('@');
    const localPart = parts[0];
    const domain = parts[1];

    // Local part validation
    if (localPart.length > 64) {
      throw new Error('Email local part cannot exceed 64 characters');
    }

    if (localPart.startsWith('.') || localPart.endsWith('.')) {
      throw new Error('Email local part cannot start or end with a dot');
    }

    if (localPart.includes('..')) {
      throw new Error('Email local part cannot contain consecutive dots');
    }

    // Domain validation
    if (domain.length > 255) {
      throw new Error('Email domain cannot exceed 255 characters');
    }

    // Check for disposable email
    if (this.isDisposableEmail(domain)) {
      throw new Error('Disposable email addresses are not allowed');
    }

    // Total email length check
    if (email.length > 320) {
      throw new Error('Email cannot exceed 320 characters');
    }
  }

  private isDisposableEmail(domain: string): boolean {
    const domainLower = domain.toLowerCase();
    return DISPOSABLE_EMAIL_DOMAINS.some(disposableDomain =>
      domainLower === disposableDomain || domainLower.endsWith(`.${disposableDomain}`)
    );
  }

  public getValue(): string {
    return this.value;
  }

  public getDomain(): string {
    return this.value.split('@')[1];
  }

  public getLocalPart(): string {
    return this.value.split('@')[0];
  }

  public equals(other: Email): boolean {
    if (!other) return false;
    return this.value === other.value;
  }

  public toString(): string {
    return this.value;
  }

  protected getEqualityComponents(): any[] {
    return [this.value];
  }

  /**
   * Creates an Email value object from a string
   * @param email The email string to convert
   * @returns A new Email instance
   */
  public static create(email: string): Email {
    return new Email(email);
  }

  /**
   * Checks if a string is a valid email without creating an instance
   * @param email The email string to validate
   * @returns true if valid, false otherwise
   */
  public static isValid(email: string): boolean {
    try {
      new Email(email);
      return true;
    } catch {
      return false;
    }
  }
}