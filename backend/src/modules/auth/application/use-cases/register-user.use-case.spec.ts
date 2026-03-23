import { Test, TestingModule } from '@nestjs/testing';
import { RegisterUserUseCase } from './register-user.use-case';
import { UserRepository } from '../../../user/application/repositories/user.repository';
import { EmailService } from '../../../common/application/services/email.service';
import { Email } from '../../../user/domain/value-objects/email.vo';
import { Password } from '../../../user/domain/value-objects/password.vo';
import { User } from '../../../user/domain/entities/user.entity';
import { EmailAlreadyExistsException } from '../../../../common/exceptions/business.exceptions';

describe('RegisterUserUseCase', () => {
  let useCase: RegisterUserUseCase;
  let userRepository: jest.Mocked<UserRepository>;
  let emailService: jest.Mocked<EmailService>;

  beforeEach(async () => {
    const mockUserRepository = {
      findByEmail: jest.fn(),
      save: jest.fn(),
      findById: jest.fn(),
    };

    const mockEmailService = {
      sendVerificationEmail: jest.fn().mockResolvedValue({ messageId: 'test-id' }),
      sendWelcomeEmail: jest.fn().mockResolvedValue({ messageId: 'test-id' }),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RegisterUserUseCase,
        {
          provide: UserRepository,
          useValue: mockUserRepository,
        },
        {
          provide: EmailService,
          useValue: mockEmailService,
        },
      ],
    }).compile();

    useCase = module.get<RegisterUserUseCase>(RegisterUserUseCase);
    userRepository = module.get(UserRepository);
    emailService = module.get(EmailService);
  });

  describe('execute', () => {
    const validDto = {
      email: 'test@example.com',
      password: 'Test123!@#',
      firstName: 'John',
      lastName: 'Doe',
    };

    it('debe registrar usuario nuevo correctamente', async () => {
      userRepository.findByEmail.mockResolvedValue(null);
      userRepository.save.mockResolvedValue({
        id: 'user-123',
        email: Email.create(validDto.email).getValue() as Email,
        password: Password.create(validDto.password).getValue() as Password,
        password: Password.create(validDto.password).getValue() as Password,
        password: Password.create(validDto.password).getValue() as Password,
        firstName: validDto.firstName,
        lastName: validDto.lastName,
      } as User);

      const result = await useCase.execute(validDto);

      expect(result).toBeDefined();
      expect(result.id).toBe('user-123');
      expect(userRepository.save).toHaveBeenCalled();
    });

    it('debe verificar que email no existe antes de crear', async () => {
      userRepository.findByEmail.mockResolvedValue(null);
      userRepository.save.mockResolvedValue({} as User);

      await useCase.execute(validDto);

      expect(userRepository.findByEmail).toHaveBeenCalledWith(validDto.email);
    });

    it('debe lanzar excepción si email ya existe', async () => {
      const existingUser = {
        id: 'existing-user',
        email: Email.create(validDto.email).getValue() as Email,
      } as User;

      userRepository.findByEmail.mockResolvedValue(existingUser);

      await expect(useCase.execute(validDto)).rejects.toThrow(
        EmailAlreadyExistsException,
      );
    });

    it('debe hashear password antes de guardar', async () => {
      userRepository.findByEmail.mockResolvedValue(null);
      userRepository.save.mockResolvedValue({} as User);

      await useCase.execute(validDto);

      const saveCall = userRepository.save.mock.calls[0][0];
      const password = saveCall.password as Password;

      // Password debe estar hasheado (no debe ser el original)
      expect(password).toBeDefined();
      expect(await password.compare(validDto.password)).toBe(true);
    });

    it('debe enviar email de verificación después de crear usuario', async () => {
      userRepository.findByEmail.mockResolvedValue(null);
      userRepository.save.mockResolvedValue({
        id: 'user-123',
        email: Email.create(validDto.email).getValue() as Email,
      } as User);

      await useCase.execute(validDto);

      expect(emailService.sendVerificationEmail).toHaveBeenCalledWith(
        validDto.email,
        expect.any(String), // verification token
      );
    });

    it('debe crear usuario con isEmailVerified=false por defecto', async () => {
      userRepository.findByEmail.mockResolvedValue(null);
      userRepository.save.mockResolvedValue({} as User);

      await useCase.execute(validDto);

      const saveCall = userRepository.save.mock.calls[0][0];
      expect(saveCall.isEmailVerified).toBe(false);
    });

    it('debe validar formato de email', async () => {
      const invalidDto = {
        ...validDto,
        email: 'invalid-email',
      };

      await expect(useCase.execute(invalidDto)).rejects.toThrow();
    });

    it('debe validar fortaleza de password', async () => {
      const weakPasswordDto = {
        ...validDto,
        password: 'weak',
      };

      await expect(useCase.execute(weakPasswordDto)).rejects.toThrow();
    });

    it('debe validar que firstName no esté vacío', async () => {
      const invalidDto = {
        ...validDto,
        firstName: '',
      };

      await expect(useCase.execute(invalidDto)).rejects.toThrow();
    });

    it('debe validar que lastName no esté vacío', async () => {
      const invalidDto = {
        ...validDto,
        lastName: '',
      };

      await expect(useCase.execute(invalidDto)).rejects.toThrow();
    });
  });
});
