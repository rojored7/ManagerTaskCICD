import { Test, TestingModule } from '@nestjs/testing';
import { AuthController } from './auth.controller';
import { AuthService } from '../../application/services/auth.service';
import { Result } from '../../../common/core/result';
import { BadRequestException, UnauthorizedException } from '@nestjs/common';

describe('AuthController', () => {
  let controller: AuthController;
  let authService: jest.Mocked<AuthService>;

  beforeEach(async () => {
    const mockAuthService = {
      register: jest.fn(),
      login: jest.fn(),
      logout: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [{ provide: AuthService, useValue: mockAuthService }],
    }).compile();

    controller = module.get<AuthController>(AuthController);
    authService = module.get(AuthService);
  });

  describe('POST /api/auth/register', () => {
    it('debe retornar 201 Created en registro exitoso', async () => {
      const dto = {
        email: 'test@example.com',
        password: 'Test1234',
        name: 'Test User',
      };

      const mockUser = {
        id: 'user-123',
        email: { value: 'test@example.com' },
        name: 'Test User',
        isEmailVerified: false,
      };

      authService.register.mockResolvedValue(Result.ok(mockUser as any));

      const result = await controller.register(dto);

      expect(result).toBeDefined();
      expect(result.id).toBe('user-123');
      expect(result.email).toBe('test@example.com');
      expect(authService.register).toHaveBeenCalledWith(dto);
    });

    it('debe retornar 400 Bad Request en error de validación', async () => {
      const dto = {
        email: 'test@example.com',
        password: 'Test1234',
        name: 'Test',
      };

      authService.register.mockResolvedValue(
        Result.fail('Invalid email format'),
      );

      await expect(controller.register(dto)).rejects.toThrow(
        BadRequestException,
      );
    });

    it('debe lanzar BadRequestException cuando email ya existe', async () => {
      const dto = {
        email: 'existing@example.com',
        password: 'Test1234',
        name: 'Test User',
      };

      authService.register.mockResolvedValue(
        Result.fail('Email already exists'),
      );

      await expect(controller.register(dto)).rejects.toThrow(
        BadRequestException,
      );
      await expect(controller.register(dto)).rejects.toThrow(
        'Email already exists',
      );
    });
  });

  describe('POST /api/auth/login', () => {
    it('debe retornar tokens en login exitoso', async () => {
      const dto = {
        email: 'test@example.com',
        password: 'Test1234',
      };

      const mockResponse = {
        accessToken: 'access-token',
        refreshToken: 'refresh-token',
        user: {
          id: 'user-123',
          email: 'test@example.com',
          name: 'Test User',
          isVerified: true,
        },
      };

      authService.login.mockResolvedValue(Result.ok(mockResponse));

      const result = await controller.login(dto);

      expect(result.accessToken).toBe('access-token');
      expect(result.refreshToken).toBe('refresh-token');
      expect(result.user.id).toBe('user-123');
    });

    it('debe retornar 401 Unauthorized con credenciales incorrectas', async () => {
      const dto = {
        email: 'test@example.com',
        password: 'wrong',
      };

      authService.login.mockResolvedValue(Result.fail('Invalid credentials'));

      await expect(controller.login(dto)).rejects.toThrow(
        UnauthorizedException,
      );
    });

    it('debe lanzar UnauthorizedException cuando usuario no existe', async () => {
      const dto = {
        email: 'nonexistent@example.com',
        password: 'Test1234',
      };

      authService.login.mockResolvedValue(Result.fail('User not found'));

      await expect(controller.login(dto)).rejects.toThrow(
        UnauthorizedException,
      );
      await expect(controller.login(dto)).rejects.toThrow('User not found');
    });
  });

  describe('POST /api/auth/logout', () => {
    it('debe revocar token correctamente', async () => {
      const req = { headers: { authorization: 'Bearer valid-token' } };

      authService.logout.mockResolvedValue();

      await controller.logout(req as any);

      expect(authService.logout).toHaveBeenCalledWith('valid-token');
    });

    it('debe manejar logout sin token', async () => {
      const req = { headers: {} };

      authService.logout.mockResolvedValue();

      await controller.logout(req as any);

      expect(authService.logout).not.toHaveBeenCalled();
    });

    it('debe manejar logout con header Authorization malformado', async () => {
      const req = { headers: { authorization: 'invalid-format' } };

      authService.logout.mockResolvedValue();

      await controller.logout(req as any);

      expect(authService.logout).toHaveBeenCalledWith('invalid-format');
    });
  });
});
