import { Email } from './email.vo';

describe('Email Value Object', () => {
  describe('create', () => {
    // Test 1: RED - Validación de email válido
    it('debe crear un Email cuando el formato es válido', () => {
      const emailOrError = Email.create('test@example.com');

      expect(emailOrError.isSuccess).toBe(true);
      const email = emailOrError.getValue();
      expect(email.value).toBe('test@example.com');
    });

    // Test 2: RED - Validación de email vacío
    it('debe fallar cuando el email está vacío', () => {
      const emailOrError = Email.create('');

      expect(emailOrError.isFailure).toBe(true);
      expect(emailOrError.error).toBe('Email address cannot be empty');
    });

    // Test 3: RED - Validación de email con solo espacios
    it('debe fallar cuando el email contiene solo espacios', () => {
      const emailOrError = Email.create('   ');

      expect(emailOrError.isFailure).toBe(true);
      expect(emailOrError.error).toBe('Email address cannot be empty');
    });

    // Test 4: RED - Validación de email sin @
    it('debe fallar cuando el email no contiene @', () => {
      const emailOrError = Email.create('invalidemail.com');

      expect(emailOrError.isFailure).toBe(true);
      expect(emailOrError.error).toBe('Invalid email format');
    });

    // Test 5: RED - Validación de email sin dominio
    it('debe fallar cuando el email no tiene dominio completo', () => {
      const emailOrError = Email.create('test@');

      expect(emailOrError.isFailure).toBe(true);
      expect(emailOrError.error).toBe('Invalid email format');
    });

    // Test 6: RED - Normalización a minúsculas
    it('debe normalizar el email a minúsculas', () => {
      const emailOrError = Email.create('TEST@EXAMPLE.COM');

      expect(emailOrError.isSuccess).toBe(true);
      const email = emailOrError.getValue();
      expect(email.value).toBe('test@example.com');
    });

    // Test 7: RED - Eliminar espacios al inicio y final
    it('debe eliminar espacios al inicio y final del email', () => {
      const emailOrError = Email.create('  test@example.com  ');

      expect(emailOrError.isSuccess).toBe(true);
      const email = emailOrError.getValue();
      expect(email.value).toBe('test@example.com');
    });

    // Test 8: RED - Email con múltiples @ debe fallar
    it('debe fallar cuando el email contiene múltiples @', () => {
      const emailOrError = Email.create('test@@example.com');

      expect(emailOrError.isFailure).toBe(true);
      expect(emailOrError.error).toBe('Invalid email format');
    });

    // Test 9: RED - Email con espacios en el medio debe fallar
    it('debe fallar cuando el email contiene espacios en el medio', () => {
      const emailOrError = Email.create('test @example.com');

      expect(emailOrError.isFailure).toBe(true);
      expect(emailOrError.error).toBe('Invalid email format');
    });

    // Test 10: RED - Email sin extensión de dominio debe fallar
    it('debe fallar cuando el email no tiene extensión de dominio', () => {
      const emailOrError = Email.create('test@example');

      expect(emailOrError.isFailure).toBe(true);
      expect(emailOrError.error).toBe('Invalid email format');
    });
  });

  describe('equals', () => {
    // Test 11: Comparación de emails iguales
    it('debe retornar true cuando los emails son iguales', () => {
      const email1 = Email.create('test@example.com').getValue();
      const email2 = Email.create('test@example.com').getValue();

      expect(email1.equals(email2)).toBe(true);
    });

    // Test 12: Comparación de emails diferentes
    it('debe retornar false cuando los emails son diferentes', () => {
      const email1 = Email.create('test1@example.com').getValue();
      const email2 = Email.create('test2@example.com').getValue();

      expect(email1.equals(email2)).toBe(false);
    });

    // Test 13: Comparación con null
    it('debe retornar false cuando se compara con null', () => {
      const email = Email.create('test@example.com').getValue();

      expect(email.equals(null as any)).toBe(false);
    });

    // Test 14: Comparación case-insensitive
    it('debe ser case-insensitive en la comparación', () => {
      const email1 = Email.create('Test@Example.com').getValue();
      const email2 = Email.create('test@example.com').getValue();

      expect(email1.equals(email2)).toBe(true);
    });
  });

  describe('toString', () => {
    // Test 15: Conversión a string
    it('debe retornar el valor del email como string', () => {
      const email = Email.create('test@example.com').getValue();

      expect(email.toString()).toBe('test@example.com');
    });
  });

  describe('edge cases', () => {
    // Test 16: Email con subdominio válido
    it('debe aceptar emails con subdominios', () => {
      const emailOrError = Email.create('user@mail.example.com');

      expect(emailOrError.isSuccess).toBe(true);
      expect(emailOrError.getValue().value).toBe('user@mail.example.com');
    });

    // Test 17: Email con caracteres especiales válidos
    it('debe aceptar emails con caracteres especiales válidos', () => {
      const emailOrError = Email.create('user+tag@example.com');

      expect(emailOrError.isSuccess).toBe(true);
      expect(emailOrError.getValue().value).toBe('user+tag@example.com');
    });

    // Test 18: Email con puntos en el nombre de usuario
    it('debe aceptar emails con puntos en el nombre de usuario', () => {
      const emailOrError = Email.create('first.last@example.com');

      expect(emailOrError.isSuccess).toBe(true);
      expect(emailOrError.getValue().value).toBe('first.last@example.com');
    });

    // Test 19: Email que empieza con punto debe fallar
    it('debe fallar cuando el email empieza con punto', () => {
      const emailOrError = Email.create('.test@example.com');

      expect(emailOrError.isFailure).toBe(true);
      expect(emailOrError.error).toBe('Invalid email format');
    });

    // Test 20: Email que termina con punto antes del @ debe fallar
    it('debe fallar cuando el email termina con punto antes del @', () => {
      const emailOrError = Email.create('test.@example.com');

      expect(emailOrError.isFailure).toBe(true);
      expect(emailOrError.error).toBe('Invalid email format');
    });
  });
});
