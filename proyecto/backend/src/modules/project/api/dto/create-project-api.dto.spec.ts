import 'reflect-metadata';
import { validate } from 'class-validator';
import { plainToClass } from 'class-transformer';
import {
  CreateProjectApiDto,
  CreateProjectSettingsApiDto,
} from './create-project-api.dto';

describe('CreateProjectApiDto', () => {
  describe('validation', () => {
    it('should validate a valid DTO', async () => {
      const dto = plainToClass(CreateProjectApiDto, {
        name: 'Valid Project Name',
        description: 'A valid description',
        color: '#FF5733',
        icon: 'folder',
        settings: {
          defaultView: 'kanban',
          sortOrder: 'priority',
          groupBy: 'status',
          showCompletedTasks: true,
          showSubtasks: false,
          theme: 'dark',
        },
      });

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should pass with only required fields', async () => {
      const dto = plainToClass(CreateProjectApiDto, {
        name: 'Minimal Project',
      });

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should fail when name is missing', async () => {
      const dto = plainToClass(CreateProjectApiDto, {
        description: 'Description without name',
      });

      const errors = await validate(dto);
      expect(errors).toHaveLength(1);
      expect(errors[0].property).toBe('name');
    });

    it('should fail when name is empty', async () => {
      const dto = plainToClass(CreateProjectApiDto, {
        name: '',
      });

      const errors = await validate(dto);
      expect(errors).toHaveLength(1);
      expect(errors[0].property).toBe('name');
    });

    it('should fail when name is too short', async () => {
      const dto = plainToClass(CreateProjectApiDto, {
        name: 'AB',
      });

      const errors = await validate(dto);
      expect(errors).toHaveLength(1);
      expect(errors[0].property).toBe('name');
      expect(errors[0].constraints).toHaveProperty('minLength');
    });

    it('should fail when name exceeds 100 characters', async () => {
      const dto = plainToClass(CreateProjectApiDto, {
        name: 'A'.repeat(101),
      });

      const errors = await validate(dto);
      expect(errors).toHaveLength(1);
      expect(errors[0].property).toBe('name');
      expect(errors[0].constraints).toHaveProperty('maxLength');
    });

    it('should fail when description exceeds 500 characters', async () => {
      const dto = plainToClass(CreateProjectApiDto, {
        name: 'Valid Name',
        description: 'A'.repeat(501),
      });

      const errors = await validate(dto);
      expect(errors).toHaveLength(1);
      expect(errors[0].property).toBe('description');
      expect(errors[0].constraints).toHaveProperty('maxLength');
    });

    it('should fail with invalid hex color', async () => {
      const dto = plainToClass(CreateProjectApiDto, {
        name: 'Valid Name',
        color: 'not-a-color',
      });

      const errors = await validate(dto);
      expect(errors).toHaveLength(1);
      expect(errors[0].property).toBe('color');
      expect(errors[0].constraints).toHaveProperty('isHexColor');
    });

    it('should accept valid hex color formats', async () => {
      const validColors = ['#FF5733', '#fff', '#000000', '#ABC'];

      for (const color of validColors) {
        const dto = plainToClass(CreateProjectApiDto, {
          name: 'Valid Name',
          color,
        });

        const errors = await validate(dto);
        expect(errors).toHaveLength(0);
      }
    });

    it('should validate settings when provided', async () => {
      const dto = plainToClass(CreateProjectApiDto, {
        name: 'Valid Name',
        settings: {
          defaultView: 'invalid-view',
          sortOrder: 'invalid-sort',
        },
      });

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
    });
  });
});

describe('CreateProjectSettingsApiDto', () => {
  describe('validation', () => {
    it('should validate valid settings', async () => {
      const dto = plainToClass(CreateProjectSettingsApiDto, {
        defaultView: 'kanban',
        sortOrder: 'priority',
        groupBy: 'status',
        showCompletedTasks: true,
        showSubtasks: false,
        theme: 'dark',
      });

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should pass with partial settings', async () => {
      const dto = plainToClass(CreateProjectSettingsApiDto, {
        defaultView: 'list',
      });

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should pass with empty settings', async () => {
      const dto = plainToClass(CreateProjectSettingsApiDto, {});

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should fail with invalid defaultView', async () => {
      const dto = plainToClass(CreateProjectSettingsApiDto, {
        defaultView: 'invalid',
      });

      const errors = await validate(dto);
      expect(errors).toHaveLength(1);
      expect(errors[0].property).toBe('defaultView');
    });

    it('should fail with invalid sortOrder', async () => {
      const dto = plainToClass(CreateProjectSettingsApiDto, {
        sortOrder: 'invalid-sort',
      });

      const errors = await validate(dto);
      expect(errors).toHaveLength(1);
      expect(errors[0].property).toBe('sortOrder');
    });

    it('should fail with invalid groupBy', async () => {
      const dto = plainToClass(CreateProjectSettingsApiDto, {
        groupBy: 'invalid-group',
      });

      const errors = await validate(dto);
      expect(errors).toHaveLength(1);
      expect(errors[0].property).toBe('groupBy');
    });

    it('should fail with invalid theme', async () => {
      const dto = plainToClass(CreateProjectSettingsApiDto, {
        theme: 'invalid-theme',
      });

      const errors = await validate(dto);
      expect(errors).toHaveLength(1);
      expect(errors[0].property).toBe('theme');
    });

    it('should validate boolean fields', async () => {
      const dto = plainToClass(CreateProjectSettingsApiDto, {
        showCompletedTasks: 'not-a-boolean' as any,
        showSubtasks: 'not-a-boolean' as any,
      });

      const errors = await validate(dto);
      expect(errors).toHaveLength(2);
    });
  });
});
