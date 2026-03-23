import { Test, TestingModule } from '@nestjs/testing';
import { PasswordResetController } from './password-reset.controller';
import { PasswordResetService } from '../../application/services/password-reset.service';
import { BadRequestException, NotFoundException } from '@nestjs/common';

describe('PasswordResetController', () => {
  let controller: PasswordResetController;
  let passwordResetService: PasswordResetService;

  const mockPasswordResetService = {
    requestPasswordReset: jest.fn(),
    verifyResetToken: jest.fn(),
    resetPassword: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [PasswordResetController],
      providers: [
        {
          provide: PasswordResetService,
          useValue: mockPasswordResetService,
        },
      ],
    }).compile();

    controller = module.get<PasswordResetController>(PasswordResetController);
    passwordResetService = module.get<PasswordResetService>(
      PasswordResetService
    );

    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('forgotPassword', () => {
    it('should send password reset email successfully', async () => {
      const email = 'test@example.com';
      const expectedResponse = {
        message: 'Password reset email sent successfully',
      };

      mockPasswordResetService.requestPasswordReset.mockResolvedValue(
        expectedResponse
      );

      const result = await controller.forgotPassword({ email });

      expect(result).toEqual(expectedResponse);
      expect(
        mockPasswordResetService.requestPasswordReset
      ).toHaveBeenCalledWith(email);
    });

    it('should handle non-existent email gracefully', async () => {
      const email = 'nonexistent@example.com';
      const expectedResponse = {
        message: 'Password reset email sent successfully',
      };

      // Service should return success even for non-existent emails (security)
      mockPasswordResetService.requestPasswordReset.mockResolvedValue(
        expectedResponse
      );

      const result = await controller.forgotPassword({ email });

      expect(result).toEqual(expectedResponse);
    });

    it('should handle rate limiting for reset requests', async () => {
      const email = 'test@example.com';

      mockPasswordResetService.requestPasswordReset.mockRejectedValue(
        new BadRequestException(
          'Too many password reset requests. Please try again later'
        )
      );

      await expect(controller.forgotPassword({ email })).rejects.toThrow(
        BadRequestException
      );
    });

    it('should reject invalid email format', async () => {
      const email = 'invalid-email';

      mockPasswordResetService.requestPasswordReset.mockRejectedValue(
        new BadRequestException('Invalid email format')
      );

      await expect(controller.forgotPassword({ email })).rejects.toThrow(
        BadRequestException
      );
    });
  });

  describe('verifyResetToken', () => {
    it('should verify valid reset token', async () => {
      const token = 'valid-reset-token';
      const expectedResponse = {
        valid: true,
        email: 'test@example.com',
      };

      mockPasswordResetService.verifyResetToken.mockResolvedValue(
        expectedResponse
      );

      const result = await controller.verifyResetToken(token);

      expect(result).toEqual(expectedResponse);
      expect(mockPasswordResetService.verifyResetToken).toHaveBeenCalledWith(
        token
      );
    });

    it('should reject invalid reset token', async () => {
      const token = 'invalid-token';

      mockPasswordResetService.verifyResetToken.mockRejectedValue(
        new BadRequestException('Invalid or expired reset token')
      );

      await expect(controller.verifyResetToken(token)).rejects.toThrow(
        BadRequestException
      );
    });

    it('should reject expired reset token', async () => {
      const token = 'expired-token';

      mockPasswordResetService.verifyResetToken.mockRejectedValue(
        new BadRequestException('Password reset token has expired')
      );

      await expect(controller.verifyResetToken(token)).rejects.toThrow(
        BadRequestException
      );
    });
  });

  describe('resetPassword', () => {
    it('should reset password successfully with valid token', async () => {
      const resetDto = {
        token: 'valid-reset-token',
        newPassword: 'NewP@ssw0rd',
      };
      const expectedResponse = {
        message: 'Password reset successfully',
      };

      mockPasswordResetService.resetPassword.mockResolvedValue(
        expectedResponse
      );

      const result = await controller.resetPassword(resetDto);

      expect(result).toEqual(expectedResponse);
      expect(mockPasswordResetService.resetPassword).toHaveBeenCalledWith(
        resetDto.token,
        resetDto.newPassword
      );
    });

    it('should reject invalid reset token', async () => {
      const resetDto = {
        token: 'invalid-token',
        newPassword: 'NewP@ssw0rd',
      };

      mockPasswordResetService.resetPassword.mockRejectedValue(
        new BadRequestException('Invalid or expired reset token')
      );

      await expect(controller.resetPassword(resetDto)).rejects.toThrow(
        BadRequestException
      );
    });

    it('should reject weak password', async () => {
      const resetDto = {
        token: 'valid-reset-token',
        newPassword: 'weak',
      };

      mockPasswordResetService.resetPassword.mockRejectedValue(
        new BadRequestException(
          'Password does not meet complexity requirements'
        )
      );

      await expect(controller.resetPassword(resetDto)).rejects.toThrow(
        BadRequestException
      );
    });

    it('should reject password same as current', async () => {
      const resetDto = {
        token: 'valid-reset-token',
        newPassword: 'CurrentP@ssw0rd',
      };

      mockPasswordResetService.resetPassword.mockRejectedValue(
        new BadRequestException(
          'New password cannot be the same as the current password'
        )
      );

      await expect(controller.resetPassword(resetDto)).rejects.toThrow(
        BadRequestException
      );
    });

    it('should handle user not found', async () => {
      const resetDto = {
        token: 'token-for-deleted-user',
        newPassword: 'NewP@ssw0rd',
      };

      mockPasswordResetService.resetPassword.mockRejectedValue(
        new NotFoundException('User not found')
      );

      await expect(controller.resetPassword(resetDto)).rejects.toThrow(
        NotFoundException
      );
    });
  });
});