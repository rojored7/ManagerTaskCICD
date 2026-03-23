import { User, SubscriptionPlan } from './user.entity';
import { Email } from '../value-objects/email.vo';

describe('User Entity', () => {
  let user: User;

  beforeEach(() => {
    user = new User();
    user.id = 'test-user-id';
    user.email = Email.create('test@example.com');
    user.firstName = 'John';
    user.lastName = 'Doe';
    user.password = 'hashed-password';
    user.isEmailVerified = true;
    user.subscriptionPlan = SubscriptionPlan.FREE;
    user.loginAttempts = 0;
    user.lockedUntil = undefined;
    user.storageUsed = 0;
  });

  describe('Subscription Plan Methods', () => {
    describe('canCreateMoreTasks', () => {
      it('should allow free users to create up to 100 tasks', () => {
        user.subscriptionPlan = SubscriptionPlan.FREE;
        expect(user.canCreateMoreTasks(0)).toBe(true);
        expect(user.canCreateMoreTasks(99)).toBe(true);
        expect(user.canCreateMoreTasks(100)).toBe(false);
        expect(user.canCreateMoreTasks(101)).toBe(false);
      });

      it('should allow premium users to create up to 1000 tasks', () => {
        user.subscriptionPlan = SubscriptionPlan.PREMIUM;
        expect(user.canCreateMoreTasks(999)).toBe(true);
        expect(user.canCreateMoreTasks(1000)).toBe(false);
        expect(user.canCreateMoreTasks(1001)).toBe(false);
      });

      it('should allow business users unlimited tasks', () => {
        user.subscriptionPlan = SubscriptionPlan.BUSINESS;
        expect(user.canCreateMoreTasks(9999999)).toBe(true);
        expect(user.canCreateMoreTasks(Number.MAX_SAFE_INTEGER - 1)).toBe(true);
      });
    });

    describe('getStorageLimit', () => {
      it('should return 5GB for free users', () => {
        user.subscriptionPlan = SubscriptionPlan.FREE;
        expect(user.getStorageLimit()).toBe(5 * 1024 * 1024 * 1024);
      });

      it('should return 50GB for premium users', () => {
        user.subscriptionPlan = SubscriptionPlan.PREMIUM;
        expect(user.getStorageLimit()).toBe(50 * 1024 * 1024 * 1024);
      });

      it('should return 500GB for business users', () => {
        user.subscriptionPlan = SubscriptionPlan.BUSINESS;
        expect(user.getStorageLimit()).toBe(500 * 1024 * 1024 * 1024);
      });
    });

    describe('hasStorageAvailable', () => {
      it('should return true when storage is available', () => {
        user.subscriptionPlan = SubscriptionPlan.FREE;
        user.storageUsed = 1024 * 1024 * 1024; // 1GB used
        const requiredBytes = 1024 * 1024 * 1024; // 1GB required
        expect(user.hasStorageAvailable(requiredBytes)).toBe(true);
      });

      it('should return false when storage limit would be exceeded', () => {
        user.subscriptionPlan = SubscriptionPlan.FREE;
        user.storageUsed = 4.5 * 1024 * 1024 * 1024; // 4.5GB used
        const requiredBytes = 1024 * 1024 * 1024; // 1GB required
        expect(user.hasStorageAvailable(requiredBytes)).toBe(false);
      });

      it('should handle edge case at exact limit', () => {
        user.subscriptionPlan = SubscriptionPlan.FREE;
        user.storageUsed = 5 * 1024 * 1024 * 1024; // 5GB used (at limit)
        expect(user.hasStorageAvailable(0)).toBe(true);
        expect(user.hasStorageAvailable(1)).toBe(false);
      });
    });

    describe('getMaxProjects', () => {
      it('should return correct limits for each plan', () => {
        user.subscriptionPlan = SubscriptionPlan.FREE;
        expect(user.getMaxProjects()).toBe(3);

        user.subscriptionPlan = SubscriptionPlan.PREMIUM;
        expect(user.getMaxProjects()).toBe(20);

        user.subscriptionPlan = SubscriptionPlan.BUSINESS;
        expect(user.getMaxProjects()).toBe(Infinity);
      });
    });

    describe('getMaxTeamMembers', () => {
      it('should return correct team member limits', () => {
        user.subscriptionPlan = SubscriptionPlan.FREE;
        expect(user.getMaxTeamMembers()).toBe(1);

        user.subscriptionPlan = SubscriptionPlan.PREMIUM;
        expect(user.getMaxTeamMembers()).toBe(10);

        user.subscriptionPlan = SubscriptionPlan.BUSINESS;
        expect(user.getMaxTeamMembers()).toBe(100);
      });
    });
  });

  describe('Account Security Methods', () => {
    describe('isAccountLocked', () => {
      it('should return false when lockedUntil is undefined', () => {
        user.lockedUntil = undefined;
        expect(user.isAccountLocked()).toBe(false);
      });

      it('should return true when lock has not expired', () => {
        const futureDate = new Date();
        futureDate.setMinutes(futureDate.getMinutes() + 10);
        user.lockedUntil = futureDate;
        expect(user.isAccountLocked()).toBe(true);
      });

      it('should return false when lock has expired', () => {
        const pastDate = new Date();
        pastDate.setMinutes(pastDate.getMinutes() - 10);
        user.lockedUntil = pastDate;
        expect(user.isAccountLocked()).toBe(false);
      });
    });

    describe('lockAccount', () => {
      it('should lock account for default 30 minutes', () => {
        const now = new Date();
        user.lockAccount();

        expect(user.lockedUntil).toBeDefined();
        expect(user.lockedUntil!.getTime()).toBeGreaterThan(now.getTime());

        const expectedLockTime = now.getTime() + 30 * 60 * 1000;
        expect(Math.abs(user.lockedUntil!.getTime() - expectedLockTime)).toBeLessThan(1000);
      });

      it('should lock account for custom duration', () => {
        const now = new Date();
        const customMinutes = 60;
        user.lockAccount(customMinutes);

        const expectedLockTime = now.getTime() + customMinutes * 60 * 1000;
        expect(Math.abs(user.lockedUntil!.getTime() - expectedLockTime)).toBeLessThan(1000);
      });
    });

    describe('incrementLoginAttempts', () => {
      it('should increment login attempts', () => {
        user.loginAttempts = 0;
        user.incrementLoginAttempts();
        expect(user.loginAttempts).toBe(1);

        user.incrementLoginAttempts();
        expect(user.loginAttempts).toBe(2);
      });

      it('should lock account after 5 failed attempts', () => {
        user.loginAttempts = 4;
        expect(user.lockedUntil).toBeUndefined();

        user.incrementLoginAttempts();

        expect(user.loginAttempts).toBe(5);
        expect(user.lockedUntil).toBeDefined();
        expect(user.isAccountLocked()).toBe(true);
      });

      it('should continue incrementing after lock', () => {
        user.loginAttempts = 5;
        user.lockAccount();

        user.incrementLoginAttempts();
        expect(user.loginAttempts).toBe(6);
        expect(user.isAccountLocked()).toBe(true);
      });
    });

    describe('resetLoginAttempts', () => {
      it('should reset login attempts to 0', () => {
        user.loginAttempts = 5;
        user.lockedUntil = new Date();

        user.resetLoginAttempts();

        expect(user.loginAttempts).toBe(0);
        expect(user.lockedUntil).toBeUndefined();
      });
    });

    describe('updateLastLogin', () => {
      it('should update last login timestamp', () => {
        const before = new Date();
        user.lastLogin = undefined;

        user.updateLastLogin();

        expect(user.lastLogin).toBeDefined();
        expect(user.lastLogin!.getTime()).toBeGreaterThanOrEqual(before.getTime());
      });

      it('should reset login attempts when updating last login', () => {
        user.loginAttempts = 3;
        user.lockedUntil = new Date();

        user.updateLastLogin();

        expect(user.loginAttempts).toBe(0);
        expect(user.lockedUntil).toBeUndefined();
      });
    });
  });

  describe('User Display Methods', () => {
    describe('getFullName', () => {
      it('should return full name with first and last name', () => {
        user.firstName = 'John';
        user.lastName = 'Doe';
        expect(user.getFullName()).toBe('John Doe');
      });

      it('should trim extra spaces', () => {
        user.firstName = ' John ';
        user.lastName = ' Doe ';
        expect(user.getFullName()).toBe('John  Doe');
      });

      it('should handle missing last name', () => {
        user.firstName = 'John';
        user.lastName = '';
        expect(user.getFullName()).toBe('John');
      });

      it('should handle missing first name', () => {
        user.firstName = '';
        user.lastName = 'Doe';
        expect(user.getFullName()).toBe('Doe');
      });

      it('should return empty string when both names are missing', () => {
        user.firstName = '';
        user.lastName = '';
        expect(user.getFullName()).toBe('');
      });
    });

    describe('getDisplayName', () => {
      it('should return first name when available', () => {
        user.firstName = 'John';
        expect(user.getDisplayName()).toBe('John');
      });

      it('should return email local part when first name is empty', () => {
        user.firstName = '';
        user.email = Email.create('testuser@example.com');
        jest.spyOn(user.email, 'getLocalPart').mockReturnValue('testuser');
        expect(user.getDisplayName()).toBe('testuser');
      });

      it('should return "User" when no name or email', () => {
        user.firstName = '';
        user.email = undefined as any; // Force undefined for test
        expect(user.getDisplayName()).toBe('User');
      });
    });
  });

  describe('Token Management Methods', () => {
    describe('Email Verification Token', () => {
      describe('setEmailVerificationToken', () => {
        it('should set token with default 24 hour expiry', () => {
          const token = 'verification-token-123';
          const now = new Date();

          user.setEmailVerificationToken(token);

          expect(user.emailVerificationToken).toBe(token);
          expect(user.emailVerificationExpires).toBeDefined();

          const expectedExpiry = now.getTime() + 24 * 60 * 60 * 1000;
          expect(Math.abs(user.emailVerificationExpires!.getTime() - expectedExpiry))
            .toBeLessThan(1000);
        });

        it('should set token with custom expiry', () => {
          const token = 'verification-token-123';
          const customHours = 48;
          const now = new Date();

          user.setEmailVerificationToken(token, customHours);

          const expectedExpiry = now.getTime() + customHours * 60 * 60 * 1000;
          expect(Math.abs(user.emailVerificationExpires!.getTime() - expectedExpiry))
            .toBeLessThan(1000);
        });
      });

      describe('isEmailVerificationTokenValid', () => {
        it('should return false when no token is set', () => {
          user.emailVerificationToken = undefined;
          user.emailVerificationExpires = undefined;
          expect(user.isEmailVerificationTokenValid()).toBe(false);
        });

        it('should return false when token exists but no expiry', () => {
          user.emailVerificationToken = 'token';
          user.emailVerificationExpires = undefined;
          expect(user.isEmailVerificationTokenValid()).toBe(false);
        });

        it('should return true when token is valid and not expired', () => {
          const future = new Date();
          future.setHours(future.getHours() + 1);
          user.emailVerificationToken = 'token';
          user.emailVerificationExpires = future;
          expect(user.isEmailVerificationTokenValid()).toBe(true);
        });

        it('should return false when token has expired', () => {
          const past = new Date();
          past.setHours(past.getHours() - 1);
          user.emailVerificationToken = 'token';
          user.emailVerificationExpires = past;
          expect(user.isEmailVerificationTokenValid()).toBe(false);
        });
      });

      describe('clearEmailVerificationToken', () => {
        it('should clear both token and expiry', () => {
          user.emailVerificationToken = 'token';
          user.emailVerificationExpires = new Date();

          user.clearEmailVerificationToken();

          expect(user.emailVerificationToken).toBeUndefined();
          expect(user.emailVerificationExpires).toBeUndefined();
        });
      });
    });

    describe('Password Reset Token', () => {
      describe('setPasswordResetToken', () => {
        it('should set token with default 1 hour expiry', () => {
          const token = 'reset-token-123';
          const now = new Date();

          user.setPasswordResetToken(token);

          expect(user.passwordResetToken).toBe(token);
          expect(user.passwordResetExpires).toBeDefined();

          const expectedExpiry = now.getTime() + 60 * 60 * 1000;
          expect(Math.abs(user.passwordResetExpires!.getTime() - expectedExpiry))
            .toBeLessThan(1000);
        });

        it('should set token with custom expiry', () => {
          const token = 'reset-token-123';
          const customHours = 2;
          const now = new Date();

          user.setPasswordResetToken(token, customHours);

          const expectedExpiry = now.getTime() + customHours * 60 * 60 * 1000;
          expect(Math.abs(user.passwordResetExpires!.getTime() - expectedExpiry))
            .toBeLessThan(1000);
        });
      });

      describe('isPasswordResetTokenValid', () => {
        it('should return false when no token is set', () => {
          user.passwordResetToken = undefined;
          user.passwordResetExpires = undefined;
          expect(user.isPasswordResetTokenValid()).toBe(false);
        });

        it('should return true when token is valid and not expired', () => {
          const future = new Date();
          future.setMinutes(future.getMinutes() + 30);
          user.passwordResetToken = 'token';
          user.passwordResetExpires = future;
          expect(user.isPasswordResetTokenValid()).toBe(true);
        });

        it('should return false when token has expired', () => {
          const past = new Date();
          past.setMinutes(past.getMinutes() - 30);
          user.passwordResetToken = 'token';
          user.passwordResetExpires = past;
          expect(user.isPasswordResetTokenValid()).toBe(false);
        });
      });

      describe('clearPasswordResetToken', () => {
        it('should clear both token and expiry', () => {
          user.passwordResetToken = 'token';
          user.passwordResetExpires = new Date();

          user.clearPasswordResetToken();

          expect(user.passwordResetToken).toBeUndefined();
          expect(user.passwordResetExpires).toBeUndefined();
        });
      });
    });
  });
});