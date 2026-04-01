import {
  IsString,
  IsOptional,
  IsHexColor,
  MinLength,
  MaxLength,
  IsObject,
  ValidateNested,
  IsBoolean,
} from 'class-validator';
import { Type } from 'class-transformer';
import { CreateProjectSettingsApiDto } from './create-project-api.dto';

export class UpdateProjectApiDto {
  @IsOptional()
  @IsString({ message: 'name must be a string' })
  @MinLength(3, { message: 'name must be at least 3 characters long' })
  @MaxLength(100, { message: 'name cannot exceed 100 characters' })
  name?: string;

  @IsOptional()
  @IsString({ message: 'description must be a string' })
  @MaxLength(500, { message: 'description cannot exceed 500 characters' })
  description?: string;

  @IsOptional()
  @IsHexColor({ message: 'color must be a valid hex color code' })
  color?: string;

  @IsOptional()
  @IsString({ message: 'icon must be a string' })
  @MaxLength(50, { message: 'icon cannot exceed 50 characters' })
  icon?: string;

  @IsOptional()
  @IsBoolean({ message: 'isArchived must be a boolean' })
  isArchived?: boolean;

  @IsOptional()
  @IsObject({ message: 'settings must be an object' })
  @ValidateNested()
  @Type(() => CreateProjectSettingsApiDto)
  settings?: CreateProjectSettingsApiDto;
}
