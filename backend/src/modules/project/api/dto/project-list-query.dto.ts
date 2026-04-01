import {
  IsOptional,
  IsInt,
  Min,
  Max,
  IsEnum,
  IsBoolean,
} from 'class-validator';
import { Type } from 'class-transformer';

export class ProjectListQueryDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'page must be an integer' })
  @Min(1, { message: 'page must be at least 1' })
  page?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'limit must be an integer' })
  @Min(1, { message: 'limit must be at least 1' })
  @Max(100, { message: 'limit cannot exceed 100' })
  limit?: number;

  @IsOptional()
  @IsEnum(['name', 'createdAt', 'updatedAt'], {
    message: 'sortBy must be name, createdAt, or updatedAt',
  })
  sortBy?: 'name' | 'createdAt' | 'updatedAt';

  @IsOptional()
  @IsBoolean({ message: 'includeArchived must be a boolean' })
  includeArchived?: boolean;
}
