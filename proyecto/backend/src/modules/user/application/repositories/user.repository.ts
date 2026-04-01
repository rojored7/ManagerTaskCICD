import { User } from '../../domain/entities/user.entity';

/**
 * UserRepository Interface
 *
 * Defines the contract for user persistence operations.
 * This interface follows the Repository pattern from Clean Architecture,
 * allowing the domain layer to remain independent of infrastructure concerns.
 */
export abstract class UserRepository {
  /**
   * Find a user by their email address
   * @param email - The email address to search for
   * @returns The user if found, null otherwise
   */
  abstract findByEmail(email: string): Promise<User | null>;

  /**
   * Find a user by their ID
   * @param id - The user ID to search for
   * @returns The user if found, null otherwise
   */
  abstract findById(id: string): Promise<User | null>;

  /**
   * Save a user (create or update)
   * @param user - The user entity to save
   * @returns The saved user entity
   */
  abstract save(user: User): Promise<User>;

  /**
   * Delete a user by their ID
   * @param id - The user ID to delete
   * @returns true if deleted, false if not found
   */
  abstract delete(id: string): Promise<boolean>;

  /**
   * Find a user by their email verification token
   * @param token - The verification token
   * @returns The user if found, null otherwise
   */
  abstract findByVerificationToken(token: string): Promise<User | null>;

  /**
   * Find a user by their password reset token
   * @param token - The reset token
   * @returns The user if found, null otherwise
   */
  abstract findByPasswordResetToken(token: string): Promise<User | null>;
}
