import { Email } from './email.vo';

describe('Email Value Object', () => {
  describe('Validación de emails válidos', () => {
    it('debe aceptar email válido simple', () => {
      const email = Email.create('test@example.com');
      expect(email.isSuccess).toBe(true);
      expect(email.getValue().value).toBe('test@example.com');
    });

    it('debe normalizar email a lowercase', () => {
      const email = Email.create('TEST@EXAMPLE.COM');
      expect(email.getValue().value).toBe('test@example.com');
    });

    it('debe aceptar email con subdominios', () => {
      const email = Email.create('user@mail.company.com');
      expect(email.isSuccess).toBe(true);
    });
  });

  describe('Validación de emails inválidos', () => {
    it('debe rechazar email sin @', () => {
      const email = Email.create('invalidemail.com');
      expect(email.isFailure).toBe(true);
      expect(email.error).toContain('Invalid email format');
    });

    it('debe rechazar email sin dominio', () => {
      const email = Email.create('test@');
      expect(email.isFailure).toBe(true);
    });

    it('debe rechazar email vacío', () => {
      const email = Email.create('');
      expect(email.isFailure).toBe(true);
    });

    it('debe rechazar email con espacios', () => {
      const email = Email.create('test @example.com');
      expect(email.isFailure).toBe(true);
    });
  });

  describe('Inmutabilidad', () => {
    it('debe ser inmutable', () => {
      const email1 = Email.create('test@example.com').getValue();
      const email2 = Email.create('test@example.com').getValue();
      expect(email1.equals(email2)).toBe(true);
    });
  });
});