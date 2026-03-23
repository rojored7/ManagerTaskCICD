import { Password } from './password.vo';

describe('Password Value Object', () => {
  describe('Password Creation', () => {
    it('should create a password with valid complexity', async () => {
      const password = await Password.create('SecureP@ss8'); // Changed from 123 to avoid sequential
      expect(password).toBeInstanceOf(Password);
      expect(password.getHashedValue()).toBeDefined();
      expect(password.getHashedValue().length).toBeGreaterThan(0);
    });

    it('should hash the password', async () => {
      const plainPassword = 'SecureP@ss8'; // Changed from 123 to avoid sequential
      const password = await Password.create(plainPassword);
      const hashedValue = password.getHashedValue();

      expect(hashedValue).not.toBe(plainPassword);
      expect(hashedValue).toMatch(/^\$2[aby]?\$\d+\$/); // bcrypt format
    });

    it('should create different hashes for same password', async () => {
      const plainPassword = 'SecureP@ss8'; // Changed from 123 to avoid sequential
      const password1 = await Password.create(plainPassword);
      const password2 = await Password.create(plainPassword);

      expect(password1.getHashedValue()).not.toBe(password2.getHashedValue());
    });

    it('should create from existing hash', () => {
      const hash = '$2b$12$somevalidhash';
      const password = Password.fromHash(hash);
      expect(password.getHashedValue()).toBe(hash);
    });

    it('should reject empty hash in fromHash', () => {
      expect(() => Password.fromHash('')).toThrow('Hashed password cannot be empty');
    });
  });

  describe('Password Validation', () => {
    describe('Invalid Passwords', () => {
      it('should reject empty password', async () => {
        await expect(Password.create('')).rejects.toThrow('Password cannot be empty');
      });

      it('should reject password shorter than 8 characters', async () => {
        await expect(Password.create('Pass1!')).rejects.toThrow(
          'Password must be at least 8 characters long'
        );
      });

      it('should reject password longer than 128 characters', async () => {
        const longPassword = 'A1!' + 'a'.repeat(126);
        await expect(Password.create(longPassword)).rejects.toThrow(
          'Password cannot exceed 128 characters'
        );
      });

      it('should reject password without uppercase letter', async () => {
        await expect(Password.create('password123!')).rejects.toThrow(
          'Password must contain at least one uppercase letter'
        );
      });

      it('should reject password without lowercase letter', async () => {
        await expect(Password.create('PASSWORD123!')).rejects.toThrow(
          'Password must contain at least one lowercase letter'
        );
      });

      it('should reject password without number', async () => {
        await expect(Password.create('Password!')).rejects.toThrow(
          'Password must contain at least one number'
        );
      });

      it('should reject password without special character', async () => {
        await expect(Password.create('Password123')).rejects.toThrow(
          'Password must contain at least one special character'
        );
      });

      it('should reject common passwords', async () => {
        // Password123 contains "123" which is a sequential pattern
        await expect(Password.create('Password123!')).rejects.toThrow(
          'Password validation failed:'
        );
        // Password1 is in common passwords list but needs uppercase, lowercase, special char
        await expect(Password.create('password1!A')).rejects.toThrow(
          'Password validation failed:'
        );
        // Welcome is common but needs more chars
        await expect(Password.create('welcome8!A')).rejects.toThrow(
          'Password validation failed:'
        );
      });

      it('should reject passwords with sequential characters', async () => {
        await expect(Password.create('Abc123!@#')).rejects.toThrow(
          'Password should not contain sequential characters'
        );
        await expect(Password.create('Pass123!@')).rejects.toThrow(
          'Password should not contain sequential characters'
        );
      });

      it('should reject password with multiple validation errors', async () => {
        await expect(Password.create('pass')).rejects.toThrow(/Password validation failed/);
      });
    });

    describe('Valid Passwords', () => {
      it('should accept password with all requirements', async () => {
        const validPasswords = [
          'MyP@ssw0rd',
          'Secure8!Pass',  // Changed from 'Secure123!' to avoid sequential
          'C0mpl3x&Pass',
          'Valid$Pass99',
          'Test@8Pass',    // Changed from 'Test@1234' to avoid sequential
        ];

        for (const pass of validPasswords) {
          const password = await Password.create(pass);
          expect(password).toBeInstanceOf(Password);
        }
      });
    });
  });

  describe('Password Comparison', () => {
    it('should return true for matching password', async () => {
      const plainPassword = 'SecureP@ss8'; // Changed from 123 to avoid sequential
      const password = await Password.create(plainPassword);
      const matches = await password.compare(plainPassword);
      expect(matches).toBe(true);
    });

    it('should return false for non-matching password', async () => {
      const password = await Password.create('SecureP@ss8'); // Changed from 123
      const matches = await password.compare('WrongP@ss8');   // Changed from 123
      expect(matches).toBe(false);
    });

    it('should handle comparison errors gracefully', async () => {
      const password = Password.fromHash('invalid-hash');
      const matches = await password.compare('any-password');
      expect(matches).toBe(false);
    });
  });

  describe('Password Strength', () => {
    it('should calculate very weak password strength', () => {
      const strength = Password.calculateStrength('weak');
      expect(strength.score).toBe(0);
      expect(strength.isValid).toBe(false);
      expect(strength.feedback).toContain('Very weak password');
    });

    it('should calculate weak password strength', () => {
      const strength = Password.calculateStrength('weakpass');
      expect(strength.score).toBeLessThanOrEqual(1);
      expect(strength.isValid).toBe(false);
    });

    it('should calculate fair password strength', () => {
      const strength = Password.calculateStrength('Pass8@Ab');  // Changed to avoid sequential
      expect(strength.score).toBeGreaterThanOrEqual(2);
      expect(strength.isValid).toBe(true);
    });

    it('should calculate strong password strength', () => {
      const strength = Password.calculateStrength('MyP@ssw0rd8'); // Changed to avoid sequential
      expect(strength.score).toBeGreaterThanOrEqual(3);
      expect(strength.isValid).toBe(true);
    });

    it('should calculate very strong password strength', () => {
      const strength = Password.calculateStrength('MyV3ry$tr0ng&P@ssw0rd8!'); // Changed to avoid sequential
      expect(strength.score).toBe(4);
      expect(strength.isValid).toBe(true);
      expect(strength.feedback).toContain('Very strong password');
    });

    it('should penalize common passwords', () => {
      const strength = Password.calculateStrength('password8'); // Changed to avoid sequential
      expect(strength.score).toBeLessThanOrEqual(1);
      expect(strength.feedback).toContain('Avoid common passwords');
    });

    it('should penalize sequential characters', () => {
      const strength = Password.calculateStrength('Abcd8!@#$'); // Includes 'bcd' sequential
      expect(strength.feedback).toContain('Avoid sequential characters');
    });

    it('should provide improvement suggestions', () => {
      const strength = Password.calculateStrength('ShortP@1');
      expect(strength.feedback.some(f => f.includes('longer password'))).toBe(true);
    });

    it('should suggest special characters when missing', () => {
      const strength = Password.calculateStrength('LongPasswordWithoutSpecial8'); // Changed to avoid sequential
      expect(strength.feedback.some(f => f.includes('special characters'))).toBe(true);
    });
  });

  describe('Password Methods', () => {
    it('should mask password in toString', async () => {
      const password = await Password.create('SecureP@ss8'); // Changed from 123
      expect(password.toString()).toBe('********');
    });

    it('should compare equal passwords correctly', async () => {
      const hash = '$2b$12$somevalidhash';
      const password1 = Password.fromHash(hash);
      const password2 = Password.fromHash(hash);
      expect(password1.equals(password2)).toBe(true);
    });

    it('should compare different passwords correctly', async () => {
      const password1 = Password.fromHash('$2b$12$hash1');
      const password2 = Password.fromHash('$2b$12$hash2');
      expect(password1.equals(password2)).toBe(false);
    });

    it('should handle null in equals', async () => {
      const password = await Password.create('SecureP@ss8'); // Changed from 123
      expect(password.equals(null as any)).toBe(false);
    });
  });
});