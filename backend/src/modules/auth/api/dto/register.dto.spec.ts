import { validate } from 'class-validator';
import { RegisterDto } from './register.dto';

describe('RegisterDto', () => {
  it('debe validar DTO correcto', async () => {
    const dto = new RegisterDto();
    dto.email = 'test@example.com';
    dto.password = 'Test1234';
    dto.name = 'Test User';

    const errors = await validate(dto);
    expect(errors).toHaveLength(0);
  });

  it('debe rechazar email inválido', async () => {
    const dto = new RegisterDto();
    dto.email = 'invalid-email';
    dto.password = 'Test1234';
    dto.name = 'Test';

    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
    expect(errors[0].property).toBe('email');
  });

  it('debe rechazar password corto', async () => {
    const dto = new RegisterDto();
    dto.email = 'test@example.com';
    dto.password = 'Test12';
    dto.name = 'Test';

    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
    expect(errors[0].property).toBe('password');
  });

  it('debe rechazar password sin mayúscula', async () => {
    const dto = new RegisterDto();
    dto.email = 'test@example.com';
    dto.password = 'test1234';
    dto.name = 'Test';

    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
  });

  it('debe rechazar password sin minúscula', async () => {
    const dto = new RegisterDto();
    dto.email = 'test@example.com';
    dto.password = 'TEST1234';
    dto.name = 'Test';

    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
  });

  it('debe rechazar password sin número', async () => {
    const dto = new RegisterDto();
    dto.email = 'test@example.com';
    dto.password = 'TestTest';
    dto.name = 'Test';

    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
  });

  it('debe rechazar nombre vacío', async () => {
    const dto = new RegisterDto();
    dto.email = 'test@example.com';
    dto.password = 'Test1234';
    dto.name = '';

    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
    expect(errors.find((e) => e.property === 'name')).toBeDefined();
  });

  it('debe rechazar nombre muy largo', async () => {
    const dto = new RegisterDto();
    dto.email = 'test@example.com';
    dto.password = 'Test1234';
    dto.name = 'a'.repeat(101);

    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
    expect(errors.find((e) => e.property === 'name')).toBeDefined();
  });
});
