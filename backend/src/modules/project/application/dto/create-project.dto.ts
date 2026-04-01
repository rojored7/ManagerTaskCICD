import {
  IsString,
  IsOptional,
  IsHexColor,
  MinLength,
  MaxLength,
  IsObject,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

export class CreateProjectSettingsDto {
  @IsOptional()
  @IsString()
  defaultView?: 'list' | 'kanban' | 'calendar';

  @IsOptional()
  @IsString()
  sortOrder?: 'createdAt' | 'priority' | 'dueDate' | 'title';

  @IsOptional()
  @IsString()
  groupBy?: 'status' | 'priority' | 'assignee' | 'none';

  @IsOptional()
  showCompletedTasks?: boolean;

  @IsOptional()
  showSubtasks?: boolean;

  @IsOptional()
  theme?: 'light' | 'dark' | 'auto';
}

export class CreateProjectDto {
  @IsString()
  @MinLength(2, { message: 'Project name must be at least 2 characters long' })
  @MaxLength(100, { message: 'Project name cannot exceed 100 characters' })
  name: string;

  @IsOptional()
  @IsString()
  @MaxLength(1000, {
    message: 'Project description cannot exceed 1000 characters',
  })
  description?: string;

  @IsOptional()
  @IsHexColor({ message: 'Color must be a valid hex color code' })
  color?: string;

  @IsOptional()
  @IsString()
  @MaxLength(50, { message: 'Icon identifier cannot exceed 50 characters' })
  icon?: string;

  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => CreateProjectSettingsDto)
  settings?: CreateProjectSettingsDto;
}
