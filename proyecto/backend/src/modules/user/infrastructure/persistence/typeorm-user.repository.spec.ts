import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TypeOrmUserRepository } from './typeorm-user.repository';
import { UserEntity } from './entities/user.entity';
import { User } from '../../domain/entities/user.entity';
import { Email } from '../../domain/value-objects/email.vo';
import { Password } from '../../domain/value-objects/password.vo';

describe('TypeOrmUserRepository', () => {
  let repository: TypeOrmUserRepository;
  let ormRepository: jest.Mocked<Repository<UserEntity>>;

  const mockEmail = Email.create('test@example.com').getValue();
  const mockPassword = Password.createHashed(
    '$2b$12$hashedpassword',
  ).getValue();

  const mockUser = User.reconstitute({
    id: 'user-123',
    email: mockEmail,
    password: mockPassword,
    name: 'John Doe',
    isEmailVerified: false,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
  });

  const mockUserEntity: UserEntity = {
    id: 'user-123',
    email: 'test@example.com',
    password: '$2b$12$hashedpassword',
    firstName: 'John',
    lastName: 'Doe',
    isEmailVerified: false,
    emailVerificationToken: null,
    emailVerificationExpiresAt: null,
    passwordResetToken: null,
    passwordResetExpiresAt: null,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
  };

  beforeEach(async () => {
    const mockOrmRepository = {
      save: jest.fn(),
      findOne: jest.fn(),
      count: jest.fn(),
      delete: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TypeOrmUserRepository,
        {
          provide: getRepositoryToken(UserEntity),
          useValue: mockOrmRepository,
        },
      ],
    }).compile();

    repository = module.get<TypeOrmUserRepository>(TypeOrmUserRepository);
    ormRepository = module.get(getRepositoryToken(UserEntity));
  });

  describe('save', () => {
    it('should save a user and return domain object', async () => {
      // Arrange
      ormRepository.save.mockResolvedValue(mockUserEntity);

      // Act
      const result = await repository.save(mockUser);

      // Assert
      expect(ormRepository.save).toHaveBeenCalled();
      const savedEntity = ormRepository.save.mock.calls[0][0];
      expect(savedEntity.id).toBe(mockUser.id);
      expect(savedEntity.email).toBe(mockUser.email.value);
      expect(savedEntity.firstName).toBe('John');
      expect(savedEntity.lastName).toBe('Doe');
      expect(result).toBeInstanceOf(User);
      expect(result.id).toBe('user-123');
    });

    it('should handle single-word name', async () => {
      // Arrange
      const singleNameUser = User.reconstitute({
        id: 'user-456',
        email: mockEmail,
        password: mockPassword,
        name: 'Alice',
        isEmailVerified: false,
        createdAt: new Date('2024-01-01'),
        updatedAt: new Date('2024-01-01'),
      });
      ormRepository.save.mockResolvedValue({
        ...mockUserEntity,
        firstName: 'Alice',
        lastName: '',
      });

      // Act
      await repository.save(singleNameUser);

      // Assert
      const savedEntity = ormRepository.save.mock.calls[0][0];
      expect(savedEntity.firstName).toBe('Alice');
      expect(savedEntity.lastName).toBe('');
    });

    it('should handle multi-word last name', async () => {
      // Arrange
      const multiNameUser = User.reconstitute({
        id: 'user-789',
        email: mockEmail,
        password: mockPassword,
        name: 'Juan Carlos De La Cruz',
        isEmailVerified: false,
        createdAt: new Date('2024-01-01'),
        updatedAt: new Date('2024-01-01'),
      });
      ormRepository.save.mockResolvedValue({
        ...mockUserEntity,
        firstName: 'Juan',
        lastName: 'Carlos De La Cruz',
      });

      // Act
      await repository.save(multiNameUser);

      // Assert
      const savedEntity = ormRepository.save.mock.calls[0][0];
      expect(savedEntity.firstName).toBe('Juan');
      expect(savedEntity.lastName).toBe('Carlos De La Cruz');
    });

    it('should save email verification token', async () => {
      // Arrange
      const userWithToken = User.reconstitute({
        id: 'user-with-token',
        email: mockEmail,
        password: mockPassword,
        name: 'Token User',
        isEmailVerified: false,
        emailVerificationToken: 'token-123',
        createdAt: new Date('2024-01-01'),
        updatedAt: new Date('2024-01-01'),
      });
      ormRepository.save.mockResolvedValue({
        ...mockUserEntity,
        emailVerificationToken: 'token-123',
      });

      // Act
      await repository.save(userWithToken);

      // Assert
      const savedEntity = ormRepository.save.mock.calls[0][0];
      expect(savedEntity.emailVerificationToken).toBe('token-123');
    });

    it('should save password reset token and expiry', async () => {
      // Arrange
      const resetExpiry = new Date('2024-12-31');
      const userWithReset = User.reconstitute({
        id: 'user-with-reset',
        email: mockEmail,
        password: mockPassword,
        name: 'Reset User',
        isEmailVerified: false,
        passwordResetToken: 'reset-token',
        passwordResetExpires: resetExpiry,
        createdAt: new Date('2024-01-01'),
        updatedAt: new Date('2024-01-01'),
      });
      ormRepository.save.mockResolvedValue({
        ...mockUserEntity,
        passwordResetToken: 'reset-token',
        passwordResetExpiresAt: resetExpiry,
      });

      // Act
      await repository.save(userWithReset);

      // Assert
      const savedEntity = ormRepository.save.mock.calls[0][0];
      expect(savedEntity.passwordResetToken).toBe('reset-token');
      expect(savedEntity.passwordResetExpiresAt).toEqual(resetExpiry);
    });

    it('should handle null optional fields', async () => {
      // Arrange
      ormRepository.save.mockResolvedValue(mockUserEntity);

      // Act
      await repository.save(mockUser);

      // Assert
      const savedEntity = ormRepository.save.mock.calls[0][0];
      expect(savedEntity.emailVerificationToken).toBeNull();
      expect(savedEntity.passwordResetToken).toBeNull();
    });
  });

  describe('findById', () => {
    it('should find user by ID', async () => {
      // Arrange
      const id = 'user-123';
      ormRepository.findOne.mockResolvedValue(mockUserEntity);

      // Act
      const result = await repository.findById(id);

      // Assert
      expect(ormRepository.findOne).toHaveBeenCalledWith({ where: { id } });
      expect(result).not.toBeNull();
      expect(result!.id).toBe(id);
      expect(result).toBeInstanceOf(User);
    });

    it('should return null when user not found', async () => {
      // Arrange
      const id = 'nonexistent';
      ormRepository.findOne.mockResolvedValue(null);

      // Act
      const result = await repository.findById(id);

      // Assert
      expect(result).toBeNull();
    });

    it('should reconstruct user with all properties', async () => {
      // Arrange
      const fullEntity = {
        ...mockUserEntity,
        isEmailVerified: true,
        emailVerificationToken: 'token',
        passwordResetToken: 'reset',
        passwordResetExpiresAt: new Date('2024-12-31'),
      };
      ormRepository.findOne.mockResolvedValue(fullEntity);

      // Act
      const result = await repository.findById('user-123');

      // Assert
      expect(result).not.toBeNull();
      expect(result!.isEmailVerified).toBe(true);
      expect(result!.emailVerificationToken).toBe('token');
      expect(result!.passwordResetToken).toBe('reset');
    });

    it('should handle user with no last name', async () => {
      // Arrange
      const entityNoLastName = {
        ...mockUserEntity,
        firstName: 'Alice',
        lastName: '',
      };
      ormRepository.findOne.mockResolvedValue(entityNoLastName);

      // Act
      const result = await repository.findById('user-123');

      // Assert
      expect(result).not.toBeNull();
      expect(result!.name).toBe('Alice');
    });

    it('should default to "Unknown User" when both names empty', async () => {
      // Arrange
      const entityNoName = {
        ...mockUserEntity,
        firstName: '',
        lastName: '',
      };
      ormRepository.findOne.mockResolvedValue(entityNoName);

      // Act
      const result = await repository.findById('user-123');

      // Assert
      expect(result).not.toBeNull();
      expect(result!.name).toBe('Unknown User');
    });

    it('should throw error for invalid email in database', async () => {
      // Arrange
      const invalidEntity = {
        ...mockUserEntity,
        email: 'invalid-email',
      };
      ormRepository.findOne.mockResolvedValue(invalidEntity);

      // Act & Assert
      await expect(repository.findById('user-123')).rejects.toThrow(
        'Invalid email in database',
      );
    });
  });

  describe('findByEmail', () => {
    it('should find user by email', async () => {
      // Arrange
      const email = Email.create('test@example.com').getValue();
      ormRepository.findOne.mockResolvedValue(mockUserEntity);

      // Act
      const result = await repository.findByEmail(email);

      // Assert
      expect(ormRepository.findOne).toHaveBeenCalledWith({
        where: { email: 'test@example.com' },
      });
      expect(result).not.toBeNull();
      expect(result!.email.value).toBe('test@example.com');
    });

    it('should return null when email not found', async () => {
      // Arrange
      const email = Email.create('nonexistent@example.com').getValue();
      ormRepository.findOne.mockResolvedValue(null);

      // Act
      const result = await repository.findByEmail(email);

      // Assert
      expect(result).toBeNull();
    });

    it('should handle different email formats', async () => {
      // Arrange
      const email = Email.create('UPPERCASE@EXAMPLE.COM').getValue();
      ormRepository.findOne.mockResolvedValue({
        ...mockUserEntity,
        email: 'uppercase@example.com',
      });

      // Act
      const result = await repository.findByEmail(email);

      // Assert
      expect(result).not.toBeNull();
      expect(ormRepository.findOne).toHaveBeenCalled();
    });
  });

  describe('exists', () => {
    it('should return true when user exists', async () => {
      // Arrange
      const email = Email.create('test@example.com').getValue();
      ormRepository.count.mockResolvedValue(1);

      // Act
      const result = await repository.exists(email);

      // Assert
      expect(ormRepository.count).toHaveBeenCalledWith({
        where: { email: 'test@example.com' },
      });
      expect(result).toBe(true);
    });

    it('should return false when user does not exist', async () => {
      // Arrange
      const email = Email.create('nonexistent@example.com').getValue();
      ormRepository.count.mockResolvedValue(0);

      // Act
      const result = await repository.exists(email);

      // Assert
      expect(result).toBe(false);
    });

    it('should handle multiple users with same email (should not happen)', async () => {
      // Arrange
      const email = Email.create('test@example.com').getValue();
      ormRepository.count.mockResolvedValue(2);

      // Act
      const result = await repository.exists(email);

      // Assert
      expect(result).toBe(true);
    });
  });

  describe('delete', () => {
    it('should delete user and return true when successful', async () => {
      // Arrange
      const id = 'user-123';
      ormRepository.delete.mockResolvedValue({ affected: 1, raw: {} });

      // Act
      const result = await repository.delete(id);

      // Assert
      expect(ormRepository.delete).toHaveBeenCalledWith(id);
      expect(result).toBe(true);
    });

    it('should return false when no user was deleted', async () => {
      // Arrange
      const id = 'nonexistent';
      ormRepository.delete.mockResolvedValue({ affected: 0, raw: {} });

      // Act
      const result = await repository.delete(id);

      // Assert
      expect(result).toBe(false);
    });

    it('should return false when affected is undefined', async () => {
      // Arrange
      const id = 'user-123';
      ormRepository.delete.mockResolvedValue({ affected: undefined, raw: {} });

      // Act
      const result = await repository.delete(id);

      // Assert
      expect(result).toBe(false);
    });

    it('should handle deletion of different user IDs', async () => {
      // Arrange
      const id1 = 'user-1';
      const id2 = 'user-2';
      ormRepository.delete
        .mockResolvedValueOnce({ affected: 1, raw: {} })
        .mockResolvedValueOnce({ affected: 0, raw: {} });

      // Act
      const result1 = await repository.delete(id1);
      const result2 = await repository.delete(id2);

      // Assert
      expect(result1).toBe(true);
      expect(result2).toBe(false);
    });
  });

  describe('toEntity conversion', () => {
    it('should convert verified user to entity', async () => {
      // Arrange
      const verifiedUser = User.reconstitute({
        id: 'user-verified',
        email: mockEmail,
        password: mockPassword,
        name: 'Verified User',
        isEmailVerified: true,
        createdAt: new Date('2024-01-01'),
        updatedAt: new Date('2024-01-01'),
      });
      ormRepository.save.mockResolvedValue({
        ...mockUserEntity,
        isEmailVerified: true,
      });

      // Act
      await repository.save(verifiedUser);

      // Assert
      const savedEntity = ormRepository.save.mock.calls[0][0];
      expect(savedEntity.isEmailVerified).toBe(true);
    });

    it('should handle undefined optional fields', async () => {
      // Arrange
      const userNoOptionals = User.reconstitute({
        id: 'user-456',
        email: mockEmail,
        password: mockPassword,
        name: 'Jane Doe',
        isEmailVerified: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      ormRepository.save.mockResolvedValue({
        ...mockUserEntity,
        id: 'user-456',
        firstName: 'Jane',
        lastName: 'Doe',
      });

      // Act
      await repository.save(userNoOptionals);

      // Assert
      const savedEntity = ormRepository.save.mock.calls[0][0];
      expect(savedEntity.emailVerificationToken).toBeNull();
      expect(savedEntity.passwordResetToken).toBeNull();
    });
  });

  describe('toDomain conversion', () => {
    it('should convert entity with null values to domain', async () => {
      // Arrange
      const entityWithNulls = {
        ...mockUserEntity,
        emailVerificationToken: null,
        passwordResetToken: null,
        passwordResetExpiresAt: null,
      };
      ormRepository.findOne.mockResolvedValue(entityWithNulls);

      // Act
      const result = await repository.findById('user-123');

      // Assert
      expect(result).not.toBeNull();
      expect(result!.emailVerificationToken).toBeUndefined();
      expect(result!.passwordResetToken).toBeUndefined();
    });

    it('should convert entity with full name parts', async () => {
      // Arrange
      const entityFullName = {
        ...mockUserEntity,
        firstName: 'Maria',
        lastName: 'Garcia Lopez',
      };
      ormRepository.findOne.mockResolvedValue(entityFullName);

      // Act
      const result = await repository.findById('user-123');

      // Assert
      expect(result).not.toBeNull();
      expect(result!.name).toBe('Maria Garcia Lopez');
    });
  });

  describe('repository instantiation', () => {
    it('should be defined', () => {
      expect(repository).toBeDefined();
    });

    it('should have all required methods', () => {
      expect(repository.save).toBeDefined();
      expect(repository.findById).toBeDefined();
      expect(repository.findByEmail).toBeDefined();
      expect(repository.exists).toBeDefined();
      expect(repository.delete).toBeDefined();
    });

    it('should implement IUserRepository', () => {
      expect(typeof repository.save).toBe('function');
      expect(typeof repository.findById).toBe('function');
      expect(typeof repository.findByEmail).toBe('function');
      expect(typeof repository.exists).toBe('function');
      expect(typeof repository.delete).toBe('function');
    });
  });
});
