import {
  Controller,
  Post,
  Body,
  HttpCode,
  HttpStatus,
  UsePipes,
  ValidationPipe
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { PasswordResetService } from '@/modules/auth/application/services/password-reset.service';
import { ForgotPasswordDto } from '../dto/forgot-password.dto';
import { ResetPasswordDto } from '../dto/reset-password.dto';
import { VerifyTokenDto } from '../dto/verify-email.dto';

@ApiTags('Authentication')
@Controller('api/auth')
export class PasswordResetController {
  constructor(
    private readonly passwordResetService: PasswordResetService
  ) {}

  @Post('forgot-password')
  @HttpCode(HttpStatus.OK)
  @Throttle(3, 3600) // 3 requests per hour
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  @ApiOperation({ summary: 'Request password reset' })
  @ApiResponse({ status: 200, description: 'Reset email sent if account exists' })
  async forgotPassword(@Body() dto: ForgotPasswordDto): Promise<{ message: string }> {
    await this.passwordResetService.requestPasswordReset(dto.email);
    return {
      message: 'If your email exists, you will receive password reset instructions.'
    };
  }

  @Post('reset-password')
  @HttpCode(HttpStatus.OK)
  @Throttle(5, 3600) // 5 reset attempts per hour
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  @ApiOperation({ summary: 'Reset password with token' })
  @ApiResponse({ status: 200, description: 'Password successfully reset' })
  @ApiResponse({ status: 400, description: 'Invalid or expired token' })
  async resetPassword(@Body() dto: ResetPasswordDto): Promise<{ message: string }> {
    await this.passwordResetService.resetPassword(dto.token, dto.newPassword);
    return { message: 'Password successfully reset. You can now login.' };
  }

  @Post('verify-reset-token')
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  @ApiOperation({ summary: 'Verify if reset token is valid' })
  async verifyResetToken(@Body() dto: VerifyTokenDto): Promise<{ valid: boolean }> {
    const valid = await this.passwordResetService.verifyResetToken(dto.token);
    return { valid };
  }
}