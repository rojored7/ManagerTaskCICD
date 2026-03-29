import { validate } from 'class-validator';
import { TaskQueryDto } from './task-query.dto';

describe('TaskQueryDto', () => {
  describe('validation', () => {
    let dto: TaskQueryDto;

    beforeEach(() => {
      dto = new TaskQueryDto();
    });

    it('should pass validation with no fields (all optional)', async () => {
      // Act
      const errors = await validate(dto);

      // Assert
      expect(errors).toHaveLength(0);
    });

    it('should pass validation with all valid fields', async () => {
      // Arrange
      dto.status = 'TODO';
      dto.priority = 'HIGH';
      dto.search = 'search term';
      dto.tags = ['tag1', 'tag2'];
      dto.dueDateFrom = '2024-01-01T00:00:00Z';
      dto.dueDateTo = '2024-12-31T23:59:59Z';

      // Act
      const errors = await validate(dto);

      // Assert
      expect(errors).toHaveLength(0);
    });

    describe('status validation', () => {
      it('should pass validation when status is omitted', async () => {
        // Act
        const errors = await validate(dto);

        // Assert
        expect(errors).toHaveLength(0);
      });

      it.each(['TODO', 'IN_PROGRESS', 'DONE', 'ARCHIVED'])(
        'should pass validation with status "%s"',
        async (status) => {
          // Arrange
          dto.status = status as 'TODO' | 'IN_PROGRESS' | 'DONE' | 'ARCHIVED';

          // Act
          const errors = await validate(dto);

          // Assert
          expect(errors).toHaveLength(0);
        },
      );

      it('should fail validation with invalid status', async () => {
        // Arrange
        (dto as any).status = 'INVALID';

        // Act
        const errors = await validate(dto);

        // Assert
        expect(errors).toHaveLength(1);
        expect(errors[0].property).toBe('status');
        expect(errors[0].constraints).toHaveProperty('isEnum');
      });

      it('should fail validation when status is not a string', async () => {
        // Arrange
        (dto as any).status = 123;

        // Act
        const errors = await validate(dto);

        // Assert
        expect(errors).toHaveLength(1);
        expect(errors[0].property).toBe('status');
        expect(errors[0].constraints).toHaveProperty('isEnum');
      });
    });

    describe('priority validation', () => {
      it('should pass validation when priority is omitted', async () => {
        // Act
        const errors = await validate(dto);

        // Assert
        expect(errors).toHaveLength(0);
      });

      it.each(['LOW', 'MEDIUM', 'HIGH', 'URGENT'])(
        'should pass validation with priority "%s"',
        async (priority) => {
          // Arrange
          dto.priority = priority as 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';

          // Act
          const errors = await validate(dto);

          // Assert
          expect(errors).toHaveLength(0);
        },
      );

      it('should fail validation with invalid priority', async () => {
        // Arrange
        (dto as any).priority = 'INVALID';

        // Act
        const errors = await validate(dto);

        // Assert
        expect(errors).toHaveLength(1);
        expect(errors[0].property).toBe('priority');
        expect(errors[0].constraints).toHaveProperty('isEnum');
      });
    });

    describe('search validation', () => {
      it('should pass validation when search is omitted', async () => {
        // Act
        const errors = await validate(dto);

        // Assert
        expect(errors).toHaveLength(0);
      });

      it('should pass validation with valid search string', async () => {
        // Arrange
        dto.search = 'valid search term';

        // Act
        const errors = await validate(dto);

        // Assert
        expect(errors).toHaveLength(0);
      });

      it('should pass validation with empty search string', async () => {
        // Arrange
        dto.search = '';

        // Act
        const errors = await validate(dto);

        // Assert
        expect(errors).toHaveLength(0);
      });

      it('should fail validation when search is not a string', async () => {
        // Arrange
        (dto as any).search = 123;

        // Act
        const errors = await validate(dto);

        // Assert
        expect(errors).toHaveLength(1);
        expect(errors[0].property).toBe('search');
        expect(errors[0].constraints).toHaveProperty('isString');
      });
    });

    describe('tags validation', () => {
      it('should pass validation when tags are omitted', async () => {
        // Act
        const errors = await validate(dto);

        // Assert
        expect(errors).toHaveLength(0);
      });

      it('should pass validation with valid tags array', async () => {
        // Arrange
        dto.tags = ['tag1', 'tag2', 'tag3'];

        // Act
        const errors = await validate(dto);

        // Assert
        expect(errors).toHaveLength(0);
      });

      it('should pass validation with empty tags array', async () => {
        // Arrange
        dto.tags = [];

        // Act
        const errors = await validate(dto);

        // Assert
        expect(errors).toHaveLength(0);
      });

      it('should fail validation when tags is not an array', async () => {
        // Arrange
        (dto as any).tags = 'not-an-array';

        // Act
        const errors = await validate(dto);

        // Assert
        expect(errors).toHaveLength(1);
        expect(errors[0].property).toBe('tags');
        expect(errors[0].constraints).toHaveProperty('isArray');
      });

      it('should fail validation when tags contain non-string values', async () => {
        // Arrange
        (dto as any).tags = ['valid', 123, 'another'];

        // Act
        const errors = await validate(dto);

        // Assert
        expect(errors).toHaveLength(1);
        expect(errors[0].property).toBe('tags');
        expect(errors[0].constraints).toHaveProperty('isString');
      });
    });

    describe('dueDateFrom validation', () => {
      it('should pass validation when dueDateFrom is omitted', async () => {
        // Act
        const errors = await validate(dto);

        // Assert
        expect(errors).toHaveLength(0);
      });

      it('should pass validation with valid ISO date string', async () => {
        // Arrange
        dto.dueDateFrom = '2024-01-01T00:00:00Z';

        // Act
        const errors = await validate(dto);

        // Assert
        expect(errors).toHaveLength(0);
      });

      it('should fail validation with invalid date format', async () => {
        // Arrange
        dto.dueDateFrom = 'not-a-date';

        // Act
        const errors = await validate(dto);

        // Assert
        expect(errors).toHaveLength(1);
        expect(errors[0].property).toBe('dueDateFrom');
        expect(errors[0].constraints).toHaveProperty('isDateString');
      });
    });

    describe('dueDateTo validation', () => {
      it('should pass validation when dueDateTo is omitted', async () => {
        // Act
        const errors = await validate(dto);

        // Assert
        expect(errors).toHaveLength(0);
      });

      it('should pass validation with valid ISO date string', async () => {
        // Arrange
        dto.dueDateTo = '2024-12-31T23:59:59Z';

        // Act
        const errors = await validate(dto);

        // Assert
        expect(errors).toHaveLength(0);
      });

      it('should fail validation with invalid date format', async () => {
        // Arrange
        dto.dueDateTo = 'not-a-date';

        // Act
        const errors = await validate(dto);

        // Assert
        expect(errors).toHaveLength(1);
        expect(errors[0].property).toBe('dueDateTo');
        expect(errors[0].constraints).toHaveProperty('isDateString');
      });
    });
  });
});
