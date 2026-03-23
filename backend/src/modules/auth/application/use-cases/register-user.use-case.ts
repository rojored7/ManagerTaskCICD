import { Injectable } from '@nestjs/common';
import { UserRepository } from '../../../user/application/repositories/user.repository';
import { EmailService } from '../../../common/application/services/email.service';
import { Email } from '../../../user/domain/value-objects/email.vo';
import { Password } from '../../../user/domain/value-objects/password.vo';
import { User } from '../../../user/domain/entities/user.entity';
import { EmailAlreadyExistsException } from '../../../../common/exceptions/business.exceptions';
import { v4 as uuidv4 } from 'uuid';

export interface RegisterUserDto {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
}

/**
 * RegisterUserUseCase
 *
 * Implements the user registration business logic following Clean Architecture principles.
 *
 * Business Rules:
 * 1. Email must be unique in the system
 * 2. Password must be hashed before storage
 * 3. New users start with isEmailVerified=false
 * 4. A verification token is generated and sent via email
 * 5. firstName and lastName cannot be empty
 *
 * @remarks
 * This use case follows the TDD protocol:
 * - Tests written first (register-user.use-case.spec.ts)
 * - Implementation driven by test requirements
 * - All 10 test cases must pass
 */
@Injectable()
export class RegisterUserUseCase {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly emailService: EmailService,
  ) {}

  async execute(dto: RegisterUserDto): Promise<User> {
    // Validation: firstName and lastName cannot be empty
    this.validateInput(dto);

    // Create Email value object (validates format)
    const emailOrError = Email.create(dto.email);
    if (emailOrError.isFailure) {
      throw new Error(emailOrError.error);
    }
    const email = emailOrError.getValue();

    // Check email uniqueness
    const existingUser = await this.userRepository.findByEmail(dto.email);
    if (existingUser) {
      throw new EmailAlreadyExistsException();
    }

    // Create and hash password (validates strength)
    const passwordOrError = Password.create(dto.password);
    if (passwordOrError.isFailure) {
      throw new Error(passwordOrError.error);
    }
    const password = passwordOrError.getValue();

    // Hash the password before storing
    const hashedPasswordValue = await password.getHashedValue();
    const hashedPasswordOrError = Password.createHashed(hashedPasswordValue);
    if (hashedPasswordOrError.isFailure) {
      throw new Error(hashedPasswordOrError.error);
    }
    const hashedPassword = hashedPasswordOrError.getValue();

    // Combine first and last name
    const fullName = `${dto.firstName} ${dto.lastName}`;

    // Create user entity with isEmailVerified=false
    const userOrError = User.create({
      email,
      password: hashedPassword,
      name: fullName,
      isEmailVerified: false,
    });

    if (userOrError.isFailure) {
      throw new Error(userOrError.error);
    }

    const user = userOrError.getValue();

    // Generate verification token
    const verificationToken = user.generateEmailVerificationToken();

    // Save user to repository
    const savedUser = await this.userRepository.save(user);

    // Send verification email (fire and forget - don't block registration)
    this.emailService
      .sendVerificationEmail(dto.email, verificationToken)
      .catch((error) => {
        // Log error but don't fail registration
        console.error('Failed to send verification email:', error);
      });

    return savedUser;
  }

  private validateInput(dto: RegisterUserDto): void {
    if (!dto.firstName || dto.firstName.trim().length === 0) {
      throw new Error('First name cannot be empty');
    }

    if (!dto.lastName || dto.lastName.trim().length === 0) {
      throw new Error('Last name cannot be empty');
    }
  }
}
