import {
  Controller,
  Get,
  Param,
  UseGuards,
  NotFoundException,
} from '@nestjs/common';
import { JwtAuthGuard } from '../../../auth/api/guards/jwt-auth.guard';
import { CurrentUser } from '../../../auth/api/decorators/current-user.decorator';
import type { AuthenticatedUser } from '../../../auth/api/decorators/current-user.decorator';
import { TemplateService } from '../../application/services/template.service';

@Controller('projects/templates')
@UseGuards(JwtAuthGuard)
export class TemplateController {
  constructor(private readonly templateService: TemplateService) {}

  @Get()
  async getTemplates(@CurrentUser() _user: AuthenticatedUser) {
    return await this.templateService.getAvailableTemplates();
  }

  @Get(':name')
  async getTemplateByName(
    @CurrentUser() user: AuthenticatedUser,
    @Param('name') name: string,
  ) {
    // Get all templates and find the one with the matching name
    const templates = await this.templateService.getAvailableTemplates();
    const template = templates.find((t) => t.name === name);

    if (!template) {
      throw new NotFoundException('Template not found');
    }

    return template;
  }
}
