import { Password } from './password.vo';

describe('Password Value Object', () => {
  describe('create', () => {
    it('debe crear password válida con requisitos mínimos', () => {
      const result = Password.create('Test123');

      expect(result.isSuccess).toBe(true);
      expect(result.getValue().value).toBe('Test123');
    });

    it('debe rechazar password menor a 6 caracteres', () => {
      const result = Password.create('Ab1');

      expect(result.isFailure).toBe(true);
      expect(result.error).toContain('at least 6 characters');
    });

    it('debe rechazar password mayor a 100 caracteres', () => {
      const longPassword = 'A1' + 'a'.repeat(100);
      const result = Password.create(longPassword);

      expect(result.isFailure).toBe(true);
      expect(result.error).toContain('less than 100 characters');
    });

    it('debe rechazar password sin mayúscula', () => {
      const result = Password.create('test123');

      expect(result.isFailure).toBe(true);
      expect(result.error).toContain('one uppercase letter');
    });

    it('debe rechazar password sin minúscula', () => {
      const result = Password.create('TEST123');

      expect(result.isFailure).toBe(true);
      expect(result.error).toContain('one lowercase letter');
    });

    it('debe rechazar password sin número', () => {
      const result = Password.create('TestPassword');

      expect(result.isFailure).toBe(true);
      expect(result.error).toContain('one number');
    });
  });

  describe('createHashed', () => {
    it('debe crear password hasheada válida', () => {
      const hashedValue = '$2b$10$somehashedvalue';
      const result = Password.createHashed(hashedValue);

      expect(result.isSuccess).toBe(true);
      expect(result.getValue().value).toBe(hashedValue);
    });

    it('debe rechazar password hasheada vacía', () => {
      const result = Password.createHashed('');

      expect(result.isFailure).toBe(true);
      expect(result.error).toContain('cannot be empty');
    });
  });

  describe('comparePassword', () => {
    it('debe comparar password correctamente', async () => {
      const passwordOrError = Password.create('Test123');
      const password = passwordOrError.getValue();
      const hashedValue = await password.getHashedValue();

      const result = await password.comparePassword('Test123', hashedValue);

      expect(result).toBe(true);
    });

    it('debe retornar false con password incorrecta', async () => {
      const passwordOrError = Password.create('Test123');
      const password = passwordOrError.getValue();
      const hashedValue = await password.getHashedValue();

      const result = await password.comparePassword('Wrong123', hashedValue);

      expect(result).toBe(false);
    });
  });

  describe('compare', () => {
    it('debe comparar correctamente una password hasheada con su versión plana', async () => {
      const plainPassword = 'Test123!@#';
      const passwordOrError = Password.create(plainPassword);
      expect(passwordOrError.isSuccess).toBe(true);

      const password = passwordOrError.getValue();
      const hashedValue = await password.getHashedValue();
      const hashedPasswordOrError = Password.createHashed(hashedValue);
      expect(hashedPasswordOrError.isSuccess).toBe(true);

      const hashedPassword = hashedPasswordOrError.getValue();
      const result = await hashedPassword.compare(plainPassword);
      expect(result).toBe(true);
    });

    it('debe retornar false cuando la password no coincide', async () => {
      const plainPassword = 'Test123!@#';
      const passwordOrError = Password.create(plainPassword);
      const password = passwordOrError.getValue();
      const hashedValue = await password.getHashedValue();
      const hashedPasswordOrError = Password.createHashed(hashedValue);
      const hashedPassword = hashedPasswordOrError.getValue();

      const result = await hashedPassword.compare('WrongPassword123');
      expect(result).toBe(false);
    });

    it('debe lanzar error si se intenta comparar con password no hasheada', async () => {
      const passwordOrError = Password.create('Test123!@#');
      const password = passwordOrError.getValue();

      await expect(password.compare('Test123!@#')).rejects.toThrow(
        'Cannot compare with a non-hashed password',
      );
    });
  });

  describe('equals', () => {
    it('debe retornar true cuando dos passwords son iguales', () => {
      const password1 = Password.create('Test123').getValue();
      const password2 = Password.create('Test123').getValue();

      expect(password1.equals(password2)).toBe(true);
    });

    it('debe retornar false cuando las passwords son diferentes', () => {
      const password1 = Password.create('Test123').getValue();
      const password2 = Password.create('Different123').getValue();

      expect(password1.equals(password2)).toBe(false);
    });

    it('debe retornar false cuando se compara con null', () => {
      const password = Password.create('Test123').getValue();

      expect(password.equals(null as any)).toBe(false);
    });

    it('debe retornar false cuando se compara con undefined', () => {
      const password = Password.create('Test123').getValue();

      expect(password.equals(undefined as any)).toBe(false);
    });
  });
});
