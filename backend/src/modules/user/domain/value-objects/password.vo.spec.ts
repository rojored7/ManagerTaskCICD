import { Password } from './password.vo';

describe('Password Value Object', () => {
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
});
