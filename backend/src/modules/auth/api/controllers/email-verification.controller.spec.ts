import { Test, TestingModule } from '@nestjs/testing';
import { EmailVerificationController } from './email-verification.controller';
import { EmailVerificationService } from '../../application/services/email-verification.service';
import { BadRequestException, NotFoundException } from '@nestjs/common';

describe('EmailVerificationController', () => {
  let controller: EmailVerificationController;
  let emailVerificationService: EmailVerificationService;

  const mockEmailVerificationService = {
    verifyEmail: jest.fn(),
    resendVerificationEmail: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [EmailVerificationController],
      providers: [
        {
          provide: EmailVerificationService,
          useValue: mockEmailVerificationService,
        },
      ],
    }).compile();

    controller = module.get<EmailVerificationController>(
      EmailVerificationController
    );
    emailVerificationService = module.get<EmailVerificationService>(
      EmailVerificationService
    );

    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('verifyEmail', () => {
    it('should verify email successfully with valid token', async () => {
      const token = 'valid-verification-token';
      const expectedResponse = {
        message: 'Email verified successfully',
        user: {
          id: 'user-id',
          email: 'test@example.com',
          isEmailVerified: true,
        },
      };

      mockEmailVerificationService.verifyEmail.mockResolvedValue(
        expectedResponse
      );

      const result = await controller.verifyEmail(token);

      expect(result).toEqual(expectedResponse);
      expect(mockEmailVerificationService.verifyEmail).toHaveBeenCalledWith(
        token
      );
    });

    it('should throw BadRequestException for invalid token', async () => {
      const token = 'invalid-token';

      mockEmailVerificationService.verifyEmail.mockRejectedValue(
        new BadRequestException('Invalid or expired verification token')
      );

      await expect(controller.verifyEmail(token)).rejects.toThrow(
        BadRequestException
      );
    });

    it('should throw BadRequestException for expired token', async () => {
      const token = 'expired-token';

      mockEmailVerificationService.verifyEmail.mockRejectedValue(
        new BadRequestException('Verification token has expired')
      );

      await expect(controller.verifyEmail(token)).rejects.toThrow(
        BadRequestException
      );
    });

    it('should throw NotFoundException for non-existent user', async () => {
      const token = 'token-for-deleted-user';

      mockEmailVerificationService.verifyEmail.mockRejectedValue(
        new NotFoundException('User not found')
      );

      await expect(controller.verifyEmail(token)).rejects.toThrow(
        NotFoundException
      );
    });
  });

  describe('resendVerificationEmail', () => {
    it('should resend verification email successfully', async () => {
      const email = 'test@example.com';
      const expectedResponse = {
        message: 'Verification email sent successfully',
      };

      mockEmailVerificationService.resendVerificationEmail.mockResolvedValue(
        expectedResponse
      );

      const result = await controller.resendVerificationEmail({ email });

      expect(result).toEqual(expectedResponse);
      expect(
        mockEmailVerificationService.resendVerificationEmail
      ).toHaveBeenCalledWith(email);
    });

    it('should throw NotFoundException for non-existent email', async () => {
      const email = 'nonexistent@example.com';

      mockEmailVerificationService.resendVerificationEmail.mockRejectedValue(
        new NotFoundException('User with this email not found')
      );

      await expect(
        controller.resendVerificationEmail({ email })
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw BadRequestException for already verified email', async () => {
      const email = 'verified@example.com';

      mockEmailVerificationService.resendVerificationEmail.mockRejectedValue(
        new BadRequestException('Email is already verified')
      );

      await expect(
        controller.resendVerificationEmail({ email })
      ).rejects.toThrow(BadRequestException);
    });

    it('should handle rate limiting for resend requests', async () => {
      const email = 'test@example.com';

      mockEmailVerificationService.resendVerificationEmail.mockRejectedValue(
        new BadRequestException(
          'Too many requests. Please wait before requesting another verification email'
        )
      );

      await expect(
        controller.resendVerificationEmail({ email })
      ).rejects.toThrow(BadRequestException);
    });
  });
});