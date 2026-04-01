import { ProjectSettingsDto } from './project.dto';

export class TemplateTaskDto {
  title: string;
  description?: string;
  priority: 'URGENT' | 'HIGH' | 'MEDIUM' | 'LOW' | 'NONE';
  estimatedHours?: number;
  tags: string[];
}

export class TemplateDto {
  id: string;
  name: string;
  description: string;
  icon?: string;
  color: string;
  settings: ProjectSettingsDto;
  tasks: TemplateTaskDto[];
  taskCount: number;
  tags: string[];
  isBuiltIn: boolean;
  isCustom?: boolean; // For custom templates
  userId?: string; // Only for custom templates
  createdAt: Date;
  updatedAt: Date;
}
