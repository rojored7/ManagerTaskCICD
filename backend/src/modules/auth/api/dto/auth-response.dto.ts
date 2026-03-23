import { ApiProperty } from '@nestjs/swagger';

export class UserDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  email: string;

  @ApiProperty()
  firstName: string;

  @ApiProperty()
  lastName: string;

  @ApiProperty()
  isEmailVerified?: boolean;

  @ApiProperty()
  subscriptionPlan?: string;
}

export class AuthResponseDto {
  @ApiProperty()
  message?: string;

  @ApiProperty()
  accessToken?: string;

  @ApiProperty()
  refreshToken?: string;

  @ApiProperty()
  user?: UserDto;
}

export class TokenPairDto {
  @ApiProperty()
  accessToken: string;

  @ApiProperty()
  refreshToken: string;
}