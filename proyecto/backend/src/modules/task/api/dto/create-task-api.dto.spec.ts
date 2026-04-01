import { validate } from 'class-validator';
import { CreateTaskApiDto } from './create-task-api.dto';

describe('CreateTaskApiDto', () => {
  describe('validation', () => {
    let dto: CreateTaskApiDto;

    beforeEach(() => {
      dto = new CreateTaskApiDto();
    });

    it('should pass validation with valid required fields', async () => {
      // Arrange
      dto.title = 'Valid Task Title';

      // Act
      const errors = await validate(dto);

      // Assert
      expect(errors).toHaveLength(0);
    });

    it('should pass validation with all fields', async () => {
      // Arrange
      dto.title = 'Valid Task Title';
      dto.description = 'A detailed description of the task';
      dto.priority = 'HIGH';
      dto.dueDate = '2024-12-31T23:59:59Z';
      dto.tags = ['urgent', 'important'];

      // Act
      const errors = await validate(dto);

      // Assert
      expect(errors).toHaveLength(0);
    });

    describe('title validation', () => {
      it('should fail validation when title is missing', async () => {
        // Act
        const errors = await validate(dto);

        // Assert
        expect(errors).toHaveLength(1);
        expect(errors[0].property).toBe('title');
        expect(errors[0].constraints).toHaveProperty('isString');
      });

      it('should fail validation when title is empty', async () => {
        // Arrange
        dto.title = '';

        // Act
        const errors = await validate(dto);

        // Assert
        expect(errors).toHaveLength(1);
        expect(errors[0].property).toBe('title');
        expect(errors[0].constraints).toHaveProperty('minLength');
      });

      it('should fail validation when title is too short', async () => {
        // Arrange
        dto.title = 'ab';

        // Act
        const errors = await validate(dto);

        // Assert
        expect(errors).toHaveLength(1);
        expect(errors[0].property).toBe('title');
        expect(errors[0].constraints).toHaveProperty('minLength');
      });

      it('should fail validation when title is too long', async () => {
        // Arrange
        dto.title = 'a'.repeat(201);

        // Act
        const errors = await validate(dto);

        // Assert
        expect(errors).toHaveLength(1);
        expect(errors[0].property).toBe('title');
        expect(errors[0].constraints).toHaveProperty('maxLength');
      });

      it('should fail validation when title is not a string', async () => {
        // Arrange
        (dto as any).title = 123;

        // Act
        const errors = await validate(dto);

        // Assert
        expect(errors).toHaveLength(1);
        expect(errors[0].property).toBe('title');
        expect(errors[0].constraints).toHaveProperty('isString');
      });
    });

    describe('description validation', () => {
      it('should pass validation when description is omitted', async () => {
        // Arrange
        dto.title = 'Valid Title';

        // Act
        const errors = await validate(dto);

        // Assert
        expect(errors).toHaveLength(0);
      });

      it('should fail validation when description is too long', async () => {
        // Arrange
        dto.title = 'Valid Title';
        dto.description = 'a'.repeat(2001);

        // Act
        const errors = await validate(dto);

        // Assert
        expect(errors).toHaveLength(1);
        expect(errors[0].property).toBe('description');
        expect(errors[0].constraints).toHaveProperty('maxLength');
      });

      it('should fail validation when description is not a string', async () => {
        // Arrange
        dto.title = 'Valid Title';
        (dto as any).description = 123;

        // Act
        const errors = await validate(dto);

        // Assert
        expect(errors).toHaveLength(1);
        expect(errors[0].property).toBe('description');
        expect(errors[0].constraints).toHaveProperty('isString');
      });
    });

    describe('priority validation', () => {
      it('should pass validation when priority is omitted', async () => {
        // Arrange
        dto.title = 'Valid Title';

        // Act
        const errors = await validate(dto);

        // Assert
        expect(errors).toHaveLength(0);
      });

      it.each(['LOW', 'MEDIUM', 'HIGH', 'URGENT'])(
        'should pass validation with priority "%s"',
        async (priority) => {
          // Arrange
          dto.title = 'Valid Title';
          dto.priority = priority as 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';

          // Act
          const errors = await validate(dto);

          // Assert
          expect(errors).toHaveLength(0);
        },
      );

      it('should fail validation with invalid priority', async () => {
        // Arrange
        dto.title = 'Valid Title';
        (dto as any).priority = 'INVALID';

        // Act
        const errors = await validate(dto);

        // Assert
        expect(errors).toHaveLength(1);
        expect(errors[0].property).toBe('priority');
        expect(errors[0].constraints).toHaveProperty('isEnum');
      });
    });

    describe('dueDate validation', () => {
      it('should pass validation when dueDate is omitted', async () => {
        // Arrange
        dto.title = 'Valid Title';

        // Act
        const errors = await validate(dto);

        // Assert
        expect(errors).toHaveLength(0);
      });

      it('should pass validation with valid ISO date string', async () => {
        // Arrange
        dto.title = 'Valid Title';
        dto.dueDate = '2024-12-31T23:59:59Z';

        // Act
        const errors = await validate(dto);

        // Assert
        expect(errors).toHaveLength(0);
      });

      it('should fail validation with invalid date format', async () => {
        // Arrange
        dto.title = 'Valid Title';
        dto.dueDate = 'not-a-date';

        // Act
        const errors = await validate(dto);

        // Assert
        expect(errors).toHaveLength(1);
        expect(errors[0].property).toBe('dueDate');
        expect(errors[0].constraints).toHaveProperty('isDateString');
      });
    });

    describe('tags validation', () => {
      it('should pass validation when tags are omitted', async () => {
        // Arrange
        dto.title = 'Valid Title';

        // Act
        const errors = await validate(dto);

        // Assert
        expect(errors).toHaveLength(0);
      });

      it('should pass validation with valid tags array', async () => {
        // Arrange
        dto.title = 'Valid Title';
        dto.tags = ['tag1', 'tag2', 'tag3'];

        // Act
        const errors = await validate(dto);

        // Assert
        expect(errors).toHaveLength(0);
      });

      it('should pass validation with empty tags array', async () => {
        // Arrange
        dto.title = 'Valid Title';
        dto.tags = [];

        // Act
        const errors = await validate(dto);

        // Assert
        expect(errors).toHaveLength(0);
      });

      it('should fail validation when tags is not an array', async () => {
        // Arrange
        dto.title = 'Valid Title';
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
        dto.title = 'Valid Title';
        (dto as any).tags = ['valid', 123, 'another'];

        // Act
        const errors = await validate(dto);

        // Assert
        expect(errors).toHaveLength(1);
        expect(errors[0].property).toBe('tags');
        expect(errors[0].constraints).toHaveProperty('isString');
      });
    });
  });
});
