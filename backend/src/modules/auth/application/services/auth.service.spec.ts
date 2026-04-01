import { AuthService } from './auth.service';
import { Test, TestingModule } from '@nestjs/testing';
import { IUserRepository } from '../../../user/application/ports/user.repository.interface';
import { JwtService } from './jwt.service';
import { Email } from '../../../user/domain/value-objects/email.vo';
import { Password } from '../../../user/domain/value-objects/password.vo';
import { User } from '../../../user/domain/entities/user.entity';

describe('AuthService', () => {
  let service: AuthService;
  let userRepository: jest.Mocked<IUserRepository>;
  let jwtService: jest.Mocked<JwtService>;

  beforeEach(async () => {
    const mockUserRepository = {
      save: jest.fn(),
      findByEmail: jest.fn(),
      findById: jest.fn(),
      exists: jest.fn(),
      delete: jest.fn(),
    };

    const mockJwtService = {
      generateAccessToken: jest.fn(),
      generateRefreshToken: jest.fn(),
      verifyAccessToken: jest.fn(),
      verifyRefreshToken: jest.fn(),
      revokeToken: jest.fn(),
      isTokenRevoked: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: 'IUserRepository', useValue: mockUserRepository },
        { provide: JwtService, useValue: mockJwtService },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    userRepository = module.get('IUserRepository');
    jwtService = module.get(JwtService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('register', () => {
    it('debe registrar usuario nuevo correctamente', async () => {
      const registerDto = {
        email: 'test@example.com',
        password: 'Test1234',
        name: 'Test User',
      };

      userRepository.exists.mockReturnValue(false);
      userRepository.save.mockImplementation((user) => Promise.resolve(user));

      const result = await service.register(registerDto);

      expect(result.isSuccess).toBe(true);
      expect(userRepository.exists).toHaveBeenCalled();
      expect(userRepository.save).toHaveBeenCalled();
    });

    it('debe rechazar si email ya existe', async () => {
      const registerDto = {
        email: 'existing@example.com',
        password: 'Test1234',
        name: 'Test',
      };

      userRepository.exists.mockReturnValue(true);

      const result = await service.register(registerDto);

      expect(result.isFailure).toBe(true);
      expect(result.error).toContain('already exists');
      expect(userRepository.save).not.toHaveBeenCalled();
    });

    it('debe rechazar email inválido', async () => {
      const registerDto = {
        email: 'invalid-email',
        password: 'Test1234',
        name: 'Test',
      };

      const result = await service.register(registerDto);

      expect(result.isFailure).toBe(true);
      expect(result.error).toContain('Invalid email');
      expect(userRepository.save).not.toHaveBeenCalled();
    });

    it('debe rechazar password débil', async () => {
      const registerDto = {
        email: 'test@example.com',
        password: 'weak',
        name: 'Test',
      };

      const result = await service.register(registerDto);

      expect(result.isFailure).toBe(true);
      expect(result.error).toContain('Password');
      expect(userRepository.save).not.toHaveBeenCalled();
    });
  });

  describe('login', () => {
    it('debe login exitoso con credenciales correctas', async () => {
      const email = Email.create('test@example.com').getValue();
      const hashedPassword = await Password.create('Test1234')
        .getValue()
        .getHashedValue();
      const password = Password.createHashed(hashedPassword).getValue();
      const user = User.create({ email, password, name: 'Test' }).getValue();

      // Mock the password module to return true for comparison
      jest.spyOn(Password.prototype, 'comparePassword').mockReturnValue(true);

      userRepository.findByEmail.mockReturnValue(user);
      jwtService.generateAccessToken.mockReturnValue('access-token');
      jwtService.generateRefreshToken.mockReturnValue('refresh-token');

      const result = await service.login({
        email: 'test@example.com',
        password: 'Test1234',
      });

      expect(result.isSuccess).toBe(true);
      expect(result.getValue().accessToken).toBe('access-token');
      expect(result.getValue().refreshToken).toBe('refresh-token');
      expect(result.getValue().user.email).toBe('test@example.com');
    });

    it('debe rechazar si usuario no existe', async () => {
      userRepository.findByEmail.mockReturnValue(null);

      const result = await service.login({
        email: 'notfound@example.com',
        password: 'Test1234',
      });

      expect(result.isFailure).toBe(true);
      expect(result.error).toContain('Invalid credentials');
    });

    it('debe rechazar password incorrecta', async () => {
      const email = Email.create('test@example.com').getValue();
      const hashedPassword = await Password.create('Test1234')
        .getValue()
        .getHashedValue();
      const password = Password.createHashed(hashedPassword).getValue();
      const user = User.create({ email, password, name: 'Test' }).getValue();

      // Mock the password module to return false for comparison
      jest.spyOn(Password.prototype, 'comparePassword').mockReturnValue(false);

      userRepository.findByEmail.mockReturnValue(user);

      const result = await service.login({
        email: 'test@example.com',
        password: 'WrongPassword123',
      });

      expect(result.isFailure).toBe(true);
      expect(result.error).toContain('Invalid credentials');
    });
  });

  describe('logout', () => {
    it('debe revocar token correctamente', async () => {
      const token = 'valid-access-token';
      jwtService.revokeToken.mockReturnValue();

      await service.logout(token);

      expect(jwtService.revokeToken).toHaveBeenCalledWith(token);
    });
  });

  describe('validateUser', () => {
    it('debe validar usuario con token válido', async () => {
      const userId = 'user-123';
      const token = 'valid-token';
      const user = User.reconstitute({
        id: userId,
        email: Email.create('test@example.com').getValue(),
        password: Password.create('Test1234').getValue(),
        name: 'Test User',
        createdAt: new Date(),
        updatedAt: new Date(),
        isEmailVerified: true,
      });

      jwtService.verifyAccessToken.mockReturnValue({ userId });
      userRepository.findById.mockReturnValue(user);

      const result = await service.validateUser(token);

      expect(result.isSuccess).toBe(true);
      expect(result.getValue().id).toBe(userId);
      expect(result.getValue().email.value).toBe('test@example.com');
    });

    it('debe rechazar token inválido', async () => {
      jwtService.verifyAccessToken.mockRejectedValue(
        new Error('Invalid token'),
      );

      const result = await service.validateUser('invalid-token');

      expect(result.isFailure).toBe(true);
      expect(result.error).toContain('Invalid token');
    });

    it('debe rechazar si usuario no existe', async () => {
      jwtService.verifyAccessToken.mockReturnValue({ userId: 'user-123' });
      userRepository.findById.mockReturnValue(null);

      const result = await service.validateUser('valid-token');

      expect(result.isFailure).toBe(true);
      expect(result.error).toContain('User not found');
    });
  });

  describe('refreshTokens', () => {
    it('debe refrescar tokens correctamente', async () => {
      const userId = 'user-123';
      const refreshToken = 'valid-refresh-token';
      const user = User.reconstitute({
        id: userId,
        email: Email.create('test@example.com').getValue(),
        password: Password.create('Test1234').getValue(),
        name: 'Test User',
        createdAt: new Date(),
        updatedAt: new Date(),
        isEmailVerified: true,
      });

      jwtService.verifyRefreshToken.mockReturnValue({ userId });
      userRepository.findById.mockReturnValue(user);
      jwtService.generateAccessToken.mockReturnValue('new-access-token');
      jwtService.generateRefreshToken.mockReturnValue('new-refresh-token');

      const result = await service.refreshTokens(refreshToken);

      expect(result.isSuccess).toBe(true);
      expect(result.getValue().accessToken).toBe('new-access-token');
      expect(result.getValue().refreshToken).toBe('new-refresh-token');
      expect(result.getValue().user.id).toBe(userId);
      expect(result.getValue().user.email).toBe('test@example.com');
    });

    it('debe rechazar refresh token inválido', async () => {
      jwtService.verifyRefreshToken.mockImplementation(() => {
        throw new Error('Invalid refresh token');
      });

      const result = await service.refreshTokens('invalid-token');

      expect(result.isFailure).toBe(true);
      expect(result.error).toContain('Token refresh failed');
      expect(result.error).toContain('Invalid refresh token');
    });

    it('debe rechazar si usuario no existe después de verificar token', async () => {
      jwtService.verifyRefreshToken.mockReturnValue({ userId: 'user-123' });
      userRepository.findById.mockReturnValue(null);

      const result = await service.refreshTokens('valid-refresh-token');

      expect(result.isFailure).toBe(true);
      expect(result.error).toContain('User not found');
    });
  });

  describe('register - additional error paths', () => {
    it('debe manejar errores inesperados durante el registro', async () => {
      const registerDto = {
        email: 'test@example.com',
        password: 'Test1234',
        name: 'Test User',
      };

      userRepository.exists.mockReturnValue(false);
      userRepository.save.mockRejectedValue(new Error('Database error'));

      const result = await service.register(registerDto);

      expect(result.isFailure).toBe(true);
      expect(result.error).toContain('Registration failed');
      expect(result.error).toContain('Database error');
    });
  });

  describe('login - additional error paths', () => {
    it('debe rechazar cuando el email es inválido durante login', async () => {
      const result = await service.login({
        email: 'invalid-email',
        password: 'Test1234',
      });

      expect(result.isFailure).toBe(true);
      expect(result.error).toContain('Invalid credentials');
    });

    it('debe manejar errores inesperados durante el login', async () => {
      userRepository.findByEmail.mockRejectedValue(
        new Error('Database connection lost'),
      );

      const result = await service.login({
        email: 'test@example.com',
        password: 'Test1234',
      });

      expect(result.isFailure).toBe(true);
      expect(result.error).toContain('Login failed');
      expect(result.error).toContain('Database connection lost');
    });
  });
});
