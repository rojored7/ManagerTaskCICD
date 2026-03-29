import {
  IsOptional,
  IsEnum,
  IsString,
  IsDateString,
  IsArray,
} from 'class-validator';

export class TaskQueryDto {
  @IsOptional()
  @IsEnum(['TODO', 'IN_PROGRESS', 'DONE', 'ARCHIVED'])
  status?: 'TODO' | 'IN_PROGRESS' | 'DONE' | 'ARCHIVED';

  @IsOptional()
  @IsEnum(['LOW', 'MEDIUM', 'HIGH', 'URGENT'])
  priority?: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';

  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];

  @IsOptional()
  @IsDateString()
  dueDateFrom?: string;

  @IsOptional()
  @IsDateString()
  dueDateTo?: string;
}
