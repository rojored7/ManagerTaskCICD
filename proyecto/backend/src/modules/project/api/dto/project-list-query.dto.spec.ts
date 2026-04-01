import 'reflect-metadata';
import { validate } from 'class-validator';
import { plainToClass } from 'class-transformer';
import { ProjectListQueryDto } from './project-list-query.dto';

describe('ProjectListQueryDto', () => {
  describe('validation', () => {
    it('should validate a complete query DTO', async () => {
      const dto = plainToClass(ProjectListQueryDto, {
        page: 2,
        limit: 10,
        sortBy: 'name',
        includeArchived: true,
      });

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should pass with no query parameters', async () => {
      const dto = plainToClass(ProjectListQueryDto, {});

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should validate page as positive integer', async () => {
      const dto = plainToClass(ProjectListQueryDto, {
        page: 1,
      });

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should fail with negative page number', async () => {
      const dto = plainToClass(ProjectListQueryDto, {
        page: -1,
      });

      const errors = await validate(dto);
      expect(errors).toHaveLength(1);
      expect(errors[0].property).toBe('page');
      expect(errors[0].constraints).toHaveProperty('min');
    });

    it('should fail with zero page number', async () => {
      const dto = plainToClass(ProjectListQueryDto, {
        page: 0,
      });

      const errors = await validate(dto);
      expect(errors).toHaveLength(1);
      expect(errors[0].property).toBe('page');
      expect(errors[0].constraints).toHaveProperty('min');
    });

    it('should validate limit between 1 and 100', async () => {
      const validLimits = [1, 10, 50, 100];

      for (const limit of validLimits) {
        const dto = plainToClass(ProjectListQueryDto, { limit });
        const errors = await validate(dto);
        expect(errors).toHaveLength(0);
      }
    });

    it('should fail with limit less than 1', async () => {
      const dto = plainToClass(ProjectListQueryDto, {
        limit: 0,
      });

      const errors = await validate(dto);
      expect(errors).toHaveLength(1);
      expect(errors[0].property).toBe('limit');
      expect(errors[0].constraints).toHaveProperty('min');
    });

    it('should fail with limit greater than 100', async () => {
      const dto = plainToClass(ProjectListQueryDto, {
        limit: 101,
      });

      const errors = await validate(dto);
      expect(errors).toHaveLength(1);
      expect(errors[0].property).toBe('limit');
      expect(errors[0].constraints).toHaveProperty('max');
    });

    it('should validate sortBy enum values', async () => {
      const validSortBy = ['name', 'createdAt', 'updatedAt'];

      for (const sortBy of validSortBy) {
        const dto = plainToClass(ProjectListQueryDto, { sortBy });
        const errors = await validate(dto);
        expect(errors).toHaveLength(0);
      }
    });

    it('should fail with invalid sortBy value', async () => {
      const dto = plainToClass(ProjectListQueryDto, {
        sortBy: 'invalid-sort',
      });

      const errors = await validate(dto);
      expect(errors).toHaveLength(1);
      expect(errors[0].property).toBe('sortBy');
      expect(errors[0].constraints).toHaveProperty('isEnum');
    });

    it('should validate includeArchived as boolean', async () => {
      const dto = plainToClass(ProjectListQueryDto, {
        includeArchived: true,
      });

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should fail with non-boolean includeArchived', async () => {
      const dto = plainToClass(ProjectListQueryDto, {
        includeArchived: 'yes' as any,
      });

      const errors = await validate(dto);
      expect(errors).toHaveLength(1);
      expect(errors[0].property).toBe('includeArchived');
      expect(errors[0].constraints).toHaveProperty('isBoolean');
    });

    it('should handle string numbers for page and limit', async () => {
      const dto = plainToClass(ProjectListQueryDto, {
        page: '2' as any,
        limit: '20' as any,
      });

      // Transform should convert strings to numbers
      expect(dto.page).toBe(2);
      expect(dto.limit).toBe(20);

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });
  });
});
