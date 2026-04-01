import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { IUserRepository } from '../../application/ports/user.repository.interface';
import { User } from '../../domain/entities/user.entity';
import { Email } from '../../domain/value-objects/email.vo';
import { Password } from '../../domain/value-objects/password.vo';
import { UserEntity } from './entities/user.entity';

/**
 * TypeORM implementation of IUserRepository
 * Handles persistence of User domain entities to PostgreSQL
 */
@Injectable()
export class TypeOrmUserRepository implements IUserRepository {
  constructor(
    @InjectRepository(UserEntity)
    private readonly userRepository: Repository<UserEntity>,
  ) {}

  async save(user: User): Promise<User> {
    const entity = await this.toEntity(user);
    const saved = await this.userRepository.save(entity);
    return this.toDomain(saved);
  }

  async findById(id: string): Promise<User | null> {
    const entity = await this.userRepository.findOne({ where: { id } });
    return entity ? this.toDomain(entity) : null;
  }

  async findByEmail(email: Email): Promise<User | null> {
    const emailValue = email.value;
    const entity = await this.userRepository.findOne({
      where: { email: emailValue },
    });
    return entity ? this.toDomain(entity) : null;
  }

  async exists(email: Email): Promise<boolean> {
    const count = await this.userRepository.count({
      where: { email: email.value },
    });
    return count > 0;
  }

  async delete(id: string): Promise<boolean> {
    const result = await this.userRepository.delete(id);
    return (result.affected ?? 0) > 0;
  }

  /**
   * Convert domain User to database UserEntity
   * NOTE: This method is async because it needs to hash passwords
   */
  private async toEntity(user: User): Promise<UserEntity> {
    const entity = new UserEntity();
    entity.id = user.id;
    entity.email = user.email.value;
    entity.password = await user.password.getHashedValue();

    // Extract first and last name from full name
    const nameParts = user.name.split(' ');
    entity.firstName = nameParts[0] || '';
    entity.lastName = nameParts.slice(1).join(' ') || '';

    entity.isEmailVerified = user.isEmailVerified;
    entity.emailVerificationToken = user.emailVerificationToken ?? null;
    entity.emailVerificationExpiresAt = null; // Domain doesn't track this yet
    entity.passwordResetToken = user.passwordResetToken ?? null;
    entity.passwordResetExpiresAt = user.passwordResetExpires ?? null;

    return entity;
  }

  /**
   * Convert database UserEntity to domain User
   */
  private toDomain(entity: UserEntity): User {
    const emailOrError = Email.create(entity.email);
    if (emailOrError.isFailure) {
      throw new Error(`Invalid email in database: ${entity.email}`);
    }

    const passwordOrError = Password.createHashed(entity.password);
    if (passwordOrError.isFailure) {
      throw new Error(`Invalid password in database`);
    }

    const name =
      [entity.firstName, entity.lastName].filter((part) => part).join(' ') ||
      'Unknown User';

    // Use reconstitute() for DB entities (bypasses validation for trusted data)
    return User.reconstitute({
      email: emailOrError.getValue(),
      password: passwordOrError.getValue(),
      name: name,
      id: entity.id,
      isEmailVerified: entity.isEmailVerified,
      emailVerificationToken: entity.emailVerificationToken ?? undefined,
      passwordResetToken: entity.passwordResetToken ?? undefined,
      passwordResetExpires: entity.passwordResetExpiresAt ?? undefined,
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
    });
  }
}
