import { validate } from 'class-validator';
import { LoginDto } from './login.dto';

describe('LoginDto', () => {
  it('debe validar DTO correcto', async () => {
    const dto = new LoginDto();
    dto.email = 'test@example.com';
    dto.password = 'Test1234';

    const errors = await validate(dto);
    expect(errors).toHaveLength(0);
  });

  it('debe rechazar email inválido', async () => {
    const dto = new LoginDto();
    dto.email = 'invalid-email';
    dto.password = 'Test1234';

    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
    expect(errors[0].property).toBe('email');
  });

  it('debe rechazar password corto', async () => {
    const dto = new LoginDto();
    dto.email = 'test@example.com';
    dto.password = 'Test12';

    const errors = await validate(dto);
    expect(errors.length).toBeGreaterThan(0);
    expect(errors[0].property).toBe('password');
  });

  it('debe aceptar password sin validación de complejidad', async () => {
    const dto = new LoginDto();
    dto.email = 'test@example.com';
    dto.password = 'aaaaaaaa'; // 8 caracteres pero sin complejidad

    const errors = await validate(dto);
    expect(errors).toHaveLength(0); // LoginDto no valida complejidad, solo longitud
  });
});
