import { Password } from './password.vo';

describe('Password Value Object', () => {
  describe('Validación de contraseñas válidas', () => {
    it('debe aceptar contraseña con 8+ caracteres, mayúscula, minúscula, número', () => {
      const password = Password.create('Test1234');
      expect(password.isSuccess).toBe(true);
    });

    it('debe aceptar contraseña con caracteres especiales', () => {
      const password = Password.create('Test@1234!');
      expect(password.isSuccess).toBe(true);
    });
  });

  describe('Validación de contraseñas inválidas', () => {
    it('debe rechazar contraseña <8 caracteres', () => {
      const password = Password.create('Test12');
      expect(password.isFailure).toBe(true);
      expect(password.error).toContain('at least 8 characters');
    });

    it('debe rechazar contraseña sin mayúscula', () => {
      const password = Password.create('test1234');
      expect(password.isFailure).toBe(true);
      expect(password.error).toContain('uppercase');
    });

    it('debe rechazar contraseña sin minúscula', () => {
      const password = Password.create('TEST1234');
      expect(password.isFailure).toBe(true);
      expect(password.error).toContain('lowercase');
    });

    it('debe rechazar contraseña sin número', () => {
      const password = Password.create('Testtest');
      expect(password.isFailure).toBe(true);
      expect(password.error).toContain('number');
    });
  });

  describe('Hashing', () => {
    it('debe hashear contraseña con bcrypt', async () => {
      const password = Password.create('Test1234').getValue();
      const hashed = await password.getHashedValue();
      expect(hashed).toBeDefined();
      expect(hashed).not.toBe('Test1234');
      expect(hashed.startsWith('$2b$')).toBe(true);
    });

    it('debe comparar contraseña correctamente', async () => {
      const password = Password.create('Test1234').getValue();
      const hashed = await password.getHashedValue();
      const isValid = await password.comparePassword('Test1234', hashed);
      expect(isValid).toBe(true);
    });

    it('debe rechazar contraseña incorrecta', async () => {
      const password = Password.create('Test1234').getValue();
      const hashed = await password.getHashedValue();
      const isValid = await password.comparePassword('Wrong1234', hashed);
      expect(isValid).toBe(false);
    });
  });
});