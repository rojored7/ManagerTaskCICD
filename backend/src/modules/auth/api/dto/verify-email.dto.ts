import { IsString, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class VerifyEmailDto {
  @ApiProperty({ example: '5b3a1f5d8e4c6a7b9d2f8e1a3c5b7d9f0e2a4c6b8d0f2a4c6e8a0c2e4f6a8c0e' })
  @IsString()
  @IsNotEmpty()
  token: string;
}

export class VerifyTokenDto {
  @ApiProperty({ example: '5b3a1f5d8e4c6a7b9d2f8e1a3c5b7d9f0e2a4c6b8d0f2a4c6e8a0c2e4f6a8c0e' })
  @IsString()
  @IsNotEmpty()
  token: string;
}