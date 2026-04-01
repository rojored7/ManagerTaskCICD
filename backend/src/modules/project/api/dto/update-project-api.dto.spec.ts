import 'reflect-metadata';
import { validate } from 'class-validator';
import { plainToClass } from 'class-transformer';
import { UpdateProjectApiDto } from './update-project-api.dto';

describe('UpdateProjectApiDto', () => {
  describe('validation', () => {
    it('should validate a complete update DTO', async () => {
      const dto = plainToClass(UpdateProjectApiDto, {
        name: 'Updated Project Name',
        description: 'Updated description',
        color: '#00FF00',
        icon: 'updated-icon',
        isArchived: true,
        settings: {
          defaultView: 'list',
          sortOrder: 'dueDate',
          groupBy: 'priority',
          showCompletedTasks: false,
          showSubtasks: true,
          theme: 'auto',
        },
      });

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should pass with all fields being optional', async () => {
      const dto = plainToClass(UpdateProjectApiDto, {});

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should pass with partial updates', async () => {
      const dto = plainToClass(UpdateProjectApiDto, {
        name: 'Updated Name Only',
      });

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should fail when name is too short', async () => {
      const dto = plainToClass(UpdateProjectApiDto, {
        name: 'AB',
      });

      const errors = await validate(dto);
      expect(errors).toHaveLength(1);
      expect(errors[0].property).toBe('name');
      expect(errors[0].constraints).toHaveProperty('minLength');
    });

    it('should fail when name exceeds 100 characters', async () => {
      const dto = plainToClass(UpdateProjectApiDto, {
        name: 'A'.repeat(101),
      });

      const errors = await validate(dto);
      expect(errors).toHaveLength(1);
      expect(errors[0].property).toBe('name');
      expect(errors[0].constraints).toHaveProperty('maxLength');
    });

    it('should fail when description exceeds 500 characters', async () => {
      const dto = plainToClass(UpdateProjectApiDto, {
        description: 'A'.repeat(501),
      });

      const errors = await validate(dto);
      expect(errors).toHaveLength(1);
      expect(errors[0].property).toBe('description');
      expect(errors[0].constraints).toHaveProperty('maxLength');
    });

    it('should fail with invalid hex color', async () => {
      const dto = plainToClass(UpdateProjectApiDto, {
        color: 'rgb(255,0,0)',
      });

      const errors = await validate(dto);
      expect(errors).toHaveLength(1);
      expect(errors[0].property).toBe('color');
      expect(errors[0].constraints).toHaveProperty('isHexColor');
    });

    it('should validate isArchived as boolean', async () => {
      const dto = plainToClass(UpdateProjectApiDto, {
        isArchived: 'not-a-boolean' as any,
      });

      const errors = await validate(dto);
      expect(errors).toHaveLength(1);
      expect(errors[0].property).toBe('isArchived');
      expect(errors[0].constraints).toHaveProperty('isBoolean');
    });

    it('should validate nested settings', async () => {
      const dto = plainToClass(UpdateProjectApiDto, {
        settings: {
          defaultView: 'invalid-view',
        },
      });

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThan(0);
    });

    it('should allow updating only settings', async () => {
      const dto = plainToClass(UpdateProjectApiDto, {
        settings: {
          showCompletedTasks: true,
          theme: 'dark',
        },
      });

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should allow empty strings for optional fields', async () => {
      const dto = plainToClass(UpdateProjectApiDto, {
        name: 'Valid Name',
        description: '',
        icon: '',
      });

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });
  });
});
