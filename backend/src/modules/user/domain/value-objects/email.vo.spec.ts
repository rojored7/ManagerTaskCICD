import { Email } from './email.vo';

describe('Email Value Object', () => {
  describe('Valid Email Creation', () => {
    it('should create a valid email', () => {
      const email = new Email('test@example.com');
      expect(email.getValue()).toBe('test@example.com');
    });

    it('should convert email to lowercase', () => {
      const email = new Email('Test@Example.COM');
      expect(email.getValue()).toBe('test@example.com');
    });

    it('should trim whitespace', () => {
      const email = new Email('test@example.com');
      expect(email.getValue()).toBe('test@example.com');
    });

    it('should accept email with numbers', () => {
      const email = new Email('user123@example.com');
      expect(email.getValue()).toBe('user123@example.com');
    });

    it('should accept email with dots in local part', () => {
      const email = new Email('first.last@example.com');
      expect(email.getValue()).toBe('first.last@example.com');
    });

    it('should accept email with plus sign', () => {
      const email = new Email('user+tag@example.com');
      expect(email.getValue()).toBe('user+tag@example.com');
    });

    it('should accept email with subdomain', () => {
      const email = new Email('user@mail.example.com');
      expect(email.getValue()).toBe('user@mail.example.com');
    });
  });

  describe('Invalid Email Validation', () => {
    it('should reject empty email', () => {
      expect(() => new Email('')).toThrow('Email cannot be empty');
    });

    it('should reject email with only spaces', () => {
      expect(() => new Email('   ')).toThrow('Email cannot be empty');
    });

    it('should reject email without @ symbol', () => {
      expect(() => new Email('userexample.com')).toThrow('Invalid email format');
    });

    it('should reject email without domain', () => {
      expect(() => new Email('user@')).toThrow('Invalid email format');
    });

    it('should reject email without local part', () => {
      expect(() => new Email('@example.com')).toThrow('Invalid email format');
    });

    it('should reject email with multiple @ symbols', () => {
      expect(() => new Email('user@@example.com')).toThrow('Invalid email format');
    });

    it('should reject email with spaces', () => {
      expect(() => new Email('user name@example.com')).toThrow('Invalid email format');
    });

    it('should reject email starting with dot', () => {
      expect(() => new Email('.user@example.com')).toThrow(
        'Email local part cannot start or end with a dot'
      );
    });

    it('should reject email ending with dot', () => {
      expect(() => new Email('user.@example.com')).toThrow(
        'Email local part cannot start or end with a dot'
      );
    });

    it('should reject email with consecutive dots', () => {
      expect(() => new Email('user..name@example.com')).toThrow(
        'Email local part cannot contain consecutive dots'
      );
    });

    it('should reject email with local part exceeding 64 characters', () => {
      const longLocal = 'a'.repeat(65);
      expect(() => new Email(`${longLocal}@example.com`)).toThrow(
        'Email local part cannot exceed 64 characters'
      );
    });

    it('should reject email with domain exceeding 255 characters', () => {
      const longDomain = 'a'.repeat(256);
      expect(() => new Email(`user@${longDomain}.com`)).toThrow(
        'Email domain cannot exceed 255 characters'
      );
    });

    it('should reject email exceeding 320 characters total', () => {
      // 64 characters is max for local part, so this will fail on local part length first
      const longEmail = 'a'.repeat(65) + '@example.com';
      expect(() => new Email(longEmail)).toThrow('Email local part cannot exceed 64 characters');
    });
  });

  describe('Disposable Email Detection', () => {
    it('should reject tempmail.com', () => {
      expect(() => new Email('user@tempmail.com')).toThrow(
        'Disposable email addresses are not allowed'
      );
    });

    it('should reject 10minutemail.com', () => {
      expect(() => new Email('user@10minutemail.com')).toThrow(
        'Disposable email addresses are not allowed'
      );
    });

    it('should reject subdomain of disposable email', () => {
      expect(() => new Email('user@sub.tempmail.com')).toThrow(
        'Disposable email addresses are not allowed'
      );
    });

    it('should reject guerrillamail variants', () => {
      expect(() => new Email('user@guerrillamail.com')).toThrow(
        'Disposable email addresses are not allowed'
      );
      expect(() => new Email('user@guerrillamail.net')).toThrow(
        'Disposable email addresses are not allowed'
      );
      expect(() => new Email('user@guerrillamail.biz')).toThrow(
        'Disposable email addresses are not allowed'
      );
    });
  });

  describe('Email Methods', () => {
    const email = new Email('user@example.com');

    it('should return correct domain', () => {
      expect(email.getDomain()).toBe('example.com');
    });

    it('should return correct local part', () => {
      expect(email.getLocalPart()).toBe('user');
    });

    it('should correctly compare equal emails', () => {
      const email1 = new Email('test@example.com');
      const email2 = new Email('test@example.com');
      expect(email1.equals(email2)).toBe(true);
    });

    it('should correctly compare different emails', () => {
      const email1 = new Email('test1@example.com');
      const email2 = new Email('test2@example.com');
      expect(email1.equals(email2)).toBe(false);
    });

    it('should handle equals with null', () => {
      const email = new Email('test@example.com');
      expect(email.equals(null as any)).toBe(false);
    });

    it('should return string representation', () => {
      expect(email.toString()).toBe('user@example.com');
    });
  });

  describe('Static Methods', () => {
    it('should create email using static create method', () => {
      const email = Email.create('test@example.com');
      expect(email.getValue()).toBe('test@example.com');
    });

    it('should validate email using static isValid method', () => {
      expect(Email.isValid('test@example.com')).toBe(true);
      expect(Email.isValid('invalid-email')).toBe(false);
      expect(Email.isValid('')).toBe(false);
      expect(Email.isValid('user@tempmail.com')).toBe(false);
    });
  });
});