import { validate } from 'class-validator';
import { UpdateTaskApiDto } from './update-task-api.dto';

describe('UpdateTaskApiDto', () => {
  describe('validation', () => {
    let dto: UpdateTaskApiDto;

    beforeEach(() => {
      dto = new UpdateTaskApiDto();
    });

    it('should pass validation with no fields (all optional)', async () => {
      // Act
      const errors = await validate(dto);

      // Assert
      expect(errors).toHaveLength(0);
    });

    it('should pass validation with all fields', async () => {
      // Arrange
      dto.title = 'Updated Task Title';
      dto.description = 'Updated description';
      dto.priority = 'HIGH';
      dto.dueDate = '2024-12-31T23:59:59Z';

      // Act
      const errors = await validate(dto);

      // Assert
      expect(errors).toHaveLength(0);
    });

    describe('title validation', () => {
      it('should pass validation when title is omitted', async () => {
        // Act
        const errors = await validate(dto);

        // Assert
        expect(errors).toHaveLength(0);
      });

      it('should pass validation with valid title', async () => {
        // Arrange
        dto.title = 'Valid Title';

        // Act
        const errors = await validate(dto);

        // Assert
        expect(errors).toHaveLength(0);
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
        // Act
        const errors = await validate(dto);

        // Assert
        expect(errors).toHaveLength(0);
      });

      it('should pass validation with valid description', async () => {
        // Arrange
        dto.description = 'Valid description';

        // Act
        const errors = await validate(dto);

        // Assert
        expect(errors).toHaveLength(0);
      });

      it('should fail validation when description is too long', async () => {
        // Arrange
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

      it('should fail validation when priority is not a string', async () => {
        // Arrange
        (dto as any).priority = 123;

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
        // Act
        const errors = await validate(dto);

        // Assert
        expect(errors).toHaveLength(0);
      });

      it('should pass validation with valid ISO date string', async () => {
        // Arrange
        dto.dueDate = '2024-12-31T23:59:59Z';

        // Act
        const errors = await validate(dto);

        // Assert
        expect(errors).toHaveLength(0);
      });

      it('should fail validation with invalid date format', async () => {
        // Arrange
        dto.dueDate = 'not-a-date';

        // Act
        const errors = await validate(dto);

        // Assert
        expect(errors).toHaveLength(1);
        expect(errors[0].property).toBe('dueDate');
        expect(errors[0].constraints).toHaveProperty('isDateString');
      });

      it('should fail validation when dueDate is not a string', async () => {
        // Arrange
        (dto as any).dueDate = 123;

        // Act
        const errors = await validate(dto);

        // Assert
        expect(errors).toHaveLength(1);
        expect(errors[0].property).toBe('dueDate');
        expect(errors[0].constraints).toHaveProperty('isDateString');
      });
    });
  });
});
