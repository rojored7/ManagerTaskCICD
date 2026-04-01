import { Test, TestingModule } from '@nestjs/testing';
import { TemplateController } from './template.controller';
import { TemplateService } from '../../application/services/template.service';
import { JwtAuthGuard } from '../../../auth/api/guards/jwt-auth.guard';
import { NotFoundException } from '@nestjs/common';
import type { AuthenticatedUser } from '../../../auth/api/decorators/current-user.decorator';

describe('TemplateController', () => {
  let controller: TemplateController;
  let templateService: jest.Mocked<TemplateService>;

  const mockUser: AuthenticatedUser = {
    id: 'user-123',
    userId: 'user-123',
  };

  const mockTemplates = [
    {
      name: 'scrum-board',
      displayName: 'Scrum Board',
      description: 'Agile project management template with sprints and stories',
      icon: 'agile',
      color: '#4A90E2',
      defaultSettings: {
        defaultView: 'kanban' as const,
        sortOrder: 'priority' as const,
        groupBy: 'status' as const,
        showCompletedTasks: false,
        showSubtasks: true,
        theme: 'light' as const,
      },
      predefinedTasks: [
        {
          title: 'Sprint Planning',
          description: 'Plan the upcoming sprint',
          status: 'TODO',
          priority: 'HIGH',
        },
        {
          title: 'Daily Standup',
          description: 'Daily team sync meeting',
          status: 'TODO',
          priority: 'MEDIUM',
        },
      ],
    },
    {
      name: 'personal-goals',
      displayName: 'Personal Goals',
      description: 'Track your personal goals and milestones',
      icon: 'target',
      color: '#27AE60',
      defaultSettings: {
        defaultView: 'list' as const,
        sortOrder: 'dueDate' as const,
        groupBy: 'priority' as const,
        showCompletedTasks: true,
        showSubtasks: false,
        theme: 'light' as const,
      },
      predefinedTasks: [
        {
          title: 'Define yearly goals',
          description: 'Set your main objectives for the year',
          status: 'TODO',
          priority: 'HIGH',
        },
      ],
    },
    {
      name: 'bug-tracker',
      displayName: 'Bug Tracker',
      description: 'Track and manage software bugs and issues',
      icon: 'bug',
      color: '#E74C3C',
      defaultSettings: {
        defaultView: 'kanban' as const,
        sortOrder: 'priority' as const,
        groupBy: 'status' as const,
        showCompletedTasks: false,
        showSubtasks: true,
        theme: 'light' as const,
      },
      predefinedTasks: [
        {
          title: 'Setup bug categories',
          description: 'Define bug severity levels and categories',
          status: 'TODO',
          priority: 'HIGH',
        },
      ],
    },
  ];

  beforeEach(async () => {
    templateService = {
      getAvailableTemplates: jest.fn(),
      createFromTemplate: jest.fn(),
      saveAsTemplate: jest.fn(),
    } as any;

    const module: TestingModule = await Test.createTestingModule({
      controllers: [TemplateController],
      providers: [{ provide: TemplateService, useValue: templateService }],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get<TemplateController>(TemplateController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('getTemplates', () => {
    it('should return all available templates', async () => {
      templateService.getAvailableTemplates.mockResolvedValue(mockTemplates);

      const result = await controller.getTemplates(mockUser);

      expect(result).toEqual(mockTemplates);
      expect(templateService.getAvailableTemplates).toHaveBeenCalled();
    });

    it('should return empty array when no templates available', async () => {
      templateService.getAvailableTemplates.mockResolvedValue([]);

      const result = await controller.getTemplates(mockUser);

      expect(result).toEqual([]);
      expect(templateService.getAvailableTemplates).toHaveBeenCalled();
    });
  });

  describe('getTemplateByName', () => {
    it('should return specific template by name', async () => {
      const scrumTemplate = mockTemplates[0];
      templateService.getAvailableTemplates.mockResolvedValue(mockTemplates);

      const result = await controller.getTemplateByName(
        mockUser,
        'scrum-board',
      );

      expect(result).toEqual(scrumTemplate);
      expect(templateService.getAvailableTemplates).toHaveBeenCalled();
    });

    it('should throw NotFoundException for invalid template name', async () => {
      templateService.getAvailableTemplates.mockResolvedValue(mockTemplates);

      await expect(
        controller.getTemplateByName(mockUser, 'invalid-template'),
      ).rejects.toThrow(NotFoundException);

      expect(templateService.getAvailableTemplates).toHaveBeenCalled();
    });

    it('should handle template names with special characters', async () => {
      const template = mockTemplates[1];
      templateService.getAvailableTemplates.mockResolvedValue(mockTemplates);

      const result = await controller.getTemplateByName(
        mockUser,
        'personal-goals',
      );

      expect(result).toEqual(template);
      expect(templateService.getAvailableTemplates).toHaveBeenCalled();
    });
  });
});
