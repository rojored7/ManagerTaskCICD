import {
  IsString,
  IsOptional,
  IsHexColor,
  MinLength,
  MaxLength,
  IsObject,
  ValidateNested,
  IsNotEmpty,
  IsEnum,
  IsBoolean,
} from 'class-validator';
import { Type } from 'class-transformer';

export class CreateProjectSettingsApiDto {
  @IsOptional()
  @IsEnum(['list', 'kanban', 'calendar'], {
    message: 'defaultView must be list, kanban, or calendar',
  })
  defaultView?: 'list' | 'kanban' | 'calendar';

  @IsOptional()
  @IsEnum(['createdAt', 'priority', 'dueDate', 'title'], {
    message: 'sortOrder must be createdAt, priority, dueDate, or title',
  })
  sortOrder?: 'createdAt' | 'priority' | 'dueDate' | 'title';

  @IsOptional()
  @IsEnum(['status', 'priority', 'assignee', 'none'], {
    message: 'groupBy must be status, priority, assignee, or none',
  })
  groupBy?: 'status' | 'priority' | 'assignee' | 'none';

  @IsOptional()
  @IsBoolean({ message: 'showCompletedTasks must be a boolean' })
  showCompletedTasks?: boolean;

  @IsOptional()
  @IsBoolean({ message: 'showSubtasks must be a boolean' })
  showSubtasks?: boolean;

  @IsOptional()
  @IsEnum(['light', 'dark', 'auto'], {
    message: 'theme must be light, dark, or auto',
  })
  theme?: 'light' | 'dark' | 'auto';
}

export class CreateProjectApiDto {
  @IsString({ message: 'name must be a string' })
  @IsNotEmpty({ message: 'name cannot be empty' })
  @MinLength(3, { message: 'name must be at least 3 characters long' })
  @MaxLength(100, { message: 'name cannot exceed 100 characters' })
  name: string;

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
  @IsObject({ message: 'settings must be an object' })
  @ValidateNested()
  @Type(() => CreateProjectSettingsApiDto)
  settings?: CreateProjectSettingsApiDto;
}
