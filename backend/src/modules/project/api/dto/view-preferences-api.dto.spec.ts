import 'reflect-metadata';
import { validate } from 'class-validator';
import { plainToClass } from 'class-transformer';
import { ViewPreferencesApiDto } from './view-preferences-api.dto';

describe('ViewPreferencesApiDto', () => {
  describe('validation', () => {
    it('should validate complete preferences', async () => {
      const dto = plainToClass(ViewPreferencesApiDto, {
        viewType: 'kanban',
        sortOrder: 'priority',
        groupBy: 'status',
        showCompletedTasks: true,
      });

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should pass with all fields being optional', async () => {
      const dto = plainToClass(ViewPreferencesApiDto, {});

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should pass with partial preferences', async () => {
      const dto = plainToClass(ViewPreferencesApiDto, {
        viewType: 'list',
      });

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should validate all view types', async () => {
      const viewTypes = ['list', 'kanban', 'calendar'];

      for (const viewType of viewTypes) {
        const dto = plainToClass(ViewPreferencesApiDto, { viewType });
        const errors = await validate(dto);
        expect(errors).toHaveLength(0);
      }
    });

    it('should fail with invalid viewType', async () => {
      const dto = plainToClass(ViewPreferencesApiDto, {
        viewType: 'grid',
      });

      const errors = await validate(dto);
      expect(errors).toHaveLength(1);
      expect(errors[0].property).toBe('viewType');
      expect(errors[0].constraints).toHaveProperty('isEnum');
    });

    it('should validate all sortOrder values', async () => {
      const sortOrders = ['createdAt', 'priority', 'dueDate', 'title'];

      for (const sortOrder of sortOrders) {
        const dto = plainToClass(ViewPreferencesApiDto, { sortOrder });
        const errors = await validate(dto);
        expect(errors).toHaveLength(0);
      }
    });

    it('should fail with invalid sortOrder', async () => {
      const dto = plainToClass(ViewPreferencesApiDto, {
        sortOrder: 'invalid-sort',
      });

      const errors = await validate(dto);
      expect(errors).toHaveLength(1);
      expect(errors[0].property).toBe('sortOrder');
      expect(errors[0].constraints).toHaveProperty('isEnum');
    });

    it('should validate all groupBy values', async () => {
      const groupByValues = ['status', 'priority', 'assignee', 'none'];

      for (const groupBy of groupByValues) {
        const dto = plainToClass(ViewPreferencesApiDto, { groupBy });
        const errors = await validate(dto);
        expect(errors).toHaveLength(0);
      }
    });

    it('should fail with invalid groupBy', async () => {
      const dto = plainToClass(ViewPreferencesApiDto, {
        groupBy: 'category',
      });

      const errors = await validate(dto);
      expect(errors).toHaveLength(1);
      expect(errors[0].property).toBe('groupBy');
      expect(errors[0].constraints).toHaveProperty('isEnum');
    });

    it('should validate showCompletedTasks as boolean', async () => {
      const dto = plainToClass(ViewPreferencesApiDto, {
        showCompletedTasks: true,
      });

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should fail with non-boolean showCompletedTasks', async () => {
      const dto = plainToClass(ViewPreferencesApiDto, {
        showCompletedTasks: 'yes' as any,
      });

      const errors = await validate(dto);
      expect(errors).toHaveLength(1);
      expect(errors[0].property).toBe('showCompletedTasks');
      expect(errors[0].constraints).toHaveProperty('isBoolean');
    });

    it('should allow multiple preferences at once', async () => {
      const dto = plainToClass(ViewPreferencesApiDto, {
        viewType: 'calendar',
        sortOrder: 'dueDate',
        groupBy: 'none',
        showCompletedTasks: false,
      });

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should allow only boolean preference update', async () => {
      const dto = plainToClass(ViewPreferencesApiDto, {
        showCompletedTasks: false,
      });

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });
  });
});
