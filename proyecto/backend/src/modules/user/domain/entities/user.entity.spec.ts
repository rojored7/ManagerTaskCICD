import { User } from './user.entity';
import { Email } from '../value-objects/email.vo';
import { Password } from '../value-objects/password.vo';

describe('User Entity', () => {
  let validEmail: Email;
  let validPassword: Password;

  beforeEach(() => {
    validEmail = Email.create('test@example.com').getValue();
    validPassword = Password.create('ValidPass123!').getValue();
  });

  describe('create', () => {
    // Test 1: Creación exitosa de usuario
    it('debe crear un usuario con datos válidos', () => {
      const userOrError = User.create({
        email: validEmail,
        password: validPassword,
        name: 'John Doe',
      });

      expect(userOrError.isSuccess).toBe(true);
      const user = userOrError.getValue();
      expect(user.email.value).toBe('test@example.com');
      expect(user.name).toBe('John Doe');
      expect(user.isEmailVerified).toBe(false);
      expect(user.id).toBeDefined();
      expect(user.createdAt).toBeInstanceOf(Date);
      expect(user.updatedAt).toBeInstanceOf(Date);
    });

    // Test 2: Falla con nombre vacío
    it('debe fallar cuando el nombre está vacío', () => {
      const userOrError = User.create({
        email: validEmail,
        password: validPassword,
        name: '',
      });

      expect(userOrError.isFailure).toBe(true);
      expect(userOrError.error).toBe('User name cannot be empty');
    });

    // Test 3: Falla con nombre solo espacios
    it('debe fallar cuando el nombre contiene solo espacios', () => {
      const userOrError = User.create({
        email: validEmail,
        password: validPassword,
        name: '   ',
      });

      expect(userOrError.isFailure).toBe(true);
      expect(userOrError.error).toBe('User name cannot be empty');
    });

    // Test 4: Falla con nombre muy largo
    it('debe fallar cuando el nombre excede 100 caracteres', () => {
      const longName = 'a'.repeat(101);
      const userOrError = User.create({
        email: validEmail,
        password: validPassword,
        name: longName,
      });

      expect(userOrError.isFailure).toBe(true);
      expect(userOrError.error).toBe(
        'User name must be less than 100 characters',
      );
    });

    // Test 5: Elimina espacios del nombre
    it('debe eliminar espacios al inicio y final del nombre', () => {
      const userOrError = User.create({
        email: validEmail,
        password: validPassword,
        name: '  John Doe  ',
      });

      expect(userOrError.isSuccess).toBe(true);
      const user = userOrError.getValue();
      expect(user.name).toBe('John Doe');
    });

    // Test 6: Acepta nombre de exactamente 100 caracteres
    it('debe aceptar un nombre de exactamente 100 caracteres', () => {
      const maxName = 'a'.repeat(100);
      const userOrError = User.create({
        email: validEmail,
        password: validPassword,
        name: maxName,
      });

      expect(userOrError.isSuccess).toBe(true);
      const user = userOrError.getValue();
      expect(user.name).toBe(maxName);
    });

    // Test 7: Valores por defecto correctos
    it('debe establecer valores por defecto correctamente', () => {
      const userOrError = User.create({
        email: validEmail,
        password: validPassword,
        name: 'John Doe',
      });

      const user = userOrError.getValue();
      expect(user.isEmailVerified).toBe(false);
      expect(user.emailVerificationToken).toBeUndefined();
      expect(user.passwordResetToken).toBeUndefined();
      expect(user.passwordResetExpires).toBeUndefined();
    });
  });

  describe('reconstitute', () => {
    // Test 8: Reconstituir usuario desde base de datos
    it('debe reconstituir un usuario con todos los datos', () => {
      const props = {
        id: '123e4567-e89b-12d3-a456-426614174000',
        email: validEmail,
        password: validPassword,
        name: 'John Doe',
        createdAt: new Date('2024-01-01'),
        updatedAt: new Date('2024-01-02'),
        isEmailVerified: true,
        emailVerificationToken: 'token123',
        passwordResetToken: 'reset456',
        passwordResetExpires: new Date('2024-01-03'),
      };

      const user = User.reconstitute(props);

      expect(user.id).toBe(props.id);
      expect(user.email).toBe(props.email);
      expect(user.password).toBe(props.password);
      expect(user.name).toBe(props.name);
      expect(user.createdAt).toEqual(props.createdAt);
      expect(user.updatedAt).toEqual(props.updatedAt);
      expect(user.isEmailVerified).toBe(true);
      expect(user.emailVerificationToken).toBe('token123');
      expect(user.passwordResetToken).toBe('reset456');
      expect(user.passwordResetExpires).toEqual(props.passwordResetExpires);
    });
  });

  describe('updateName', () => {
    let user: User;

    beforeEach(() => {
      user = User.create({
        email: validEmail,
        password: validPassword,
        name: 'Original Name',
      }).getValue();
    });

    // Test 9: Actualizar nombre exitosamente
    it('debe actualizar el nombre exitosamente', () => {
      const originalUpdatedAt = user.updatedAt;

      // Esperar un milisegundo para asegurar que el timestamp cambie
      jest.useFakeTimers();
      jest.advanceTimersByTime(1);

      const result = user.updateName('New Name');

      expect(result.isSuccess).toBe(true);
      expect(user.name).toBe('New Name');
      expect(user.updatedAt.getTime()).toBeGreaterThan(
        originalUpdatedAt.getTime(),
      );

      jest.useRealTimers();
    });

    // Test 10: Falla al actualizar con nombre vacío
    it('debe fallar al actualizar con nombre vacío', () => {
      const result = user.updateName('');

      expect(result.isFailure).toBe(true);
      expect(result.error).toBe('User name cannot be empty');
      expect(user.name).toBe('Original Name'); // No debe cambiar
    });

    // Test 11: Falla al actualizar con nombre muy largo
    it('debe fallar al actualizar con nombre que excede 100 caracteres', () => {
      const longName = 'a'.repeat(101);
      const result = user.updateName(longName);

      expect(result.isFailure).toBe(true);
      expect(result.error).toBe('User name must be less than 100 characters');
      expect(user.name).toBe('Original Name'); // No debe cambiar
    });

    // Test 12: Elimina espacios al actualizar nombre
    it('debe eliminar espacios al actualizar el nombre', () => {
      const result = user.updateName('  New Name  ');

      expect(result.isSuccess).toBe(true);
      expect(user.name).toBe('New Name');
    });
  });

  describe('updateEmail', () => {
    let user: User;

    beforeEach(() => {
      user = User.create({
        email: validEmail,
        password: validPassword,
        name: 'John Doe',
        isEmailVerified: true,
      }).getValue();
      // Verificar email manualmente para el test
      user.verifyEmail();
    });

    // Test 13: Actualizar email exitosamente
    it('debe actualizar el email y resetear verificación', () => {
      const newEmail = Email.create('newemail@example.com').getValue();
      const originalUpdatedAt = user.updatedAt;

      jest.useFakeTimers();
      jest.advanceTimersByTime(1);

      const result = user.updateEmail(newEmail);

      expect(result.isSuccess).toBe(true);
      expect(user.email.value).toBe('newemail@example.com');
      expect(user.isEmailVerified).toBe(false);
      expect(user.updatedAt.getTime()).toBeGreaterThan(
        originalUpdatedAt.getTime(),
      );

      jest.useRealTimers();
    });
  });

  describe('updatePassword', () => {
    let user: User;

    beforeEach(() => {
      user = User.create({
        email: validEmail,
        password: validPassword,
        name: 'John Doe',
      }).getValue();
      // Generar token de reset para el test
      user.generatePasswordResetToken();
    });

    // Test 14: Actualizar password exitosamente
    it('debe actualizar el password y limpiar tokens de reset', () => {
      const newPassword = Password.create('NewPass456!').getValue();
      const originalUpdatedAt = user.updatedAt;

      expect(user.passwordResetToken).toBeDefined();
      expect(user.passwordResetExpires).toBeDefined();

      jest.useFakeTimers();
      jest.advanceTimersByTime(1);

      const result = user.updatePassword(newPassword);

      expect(result.isSuccess).toBe(true);
      expect(user.password).toBe(newPassword);
      expect(user.passwordResetToken).toBeUndefined();
      expect(user.passwordResetExpires).toBeUndefined();
      expect(user.updatedAt.getTime()).toBeGreaterThan(
        originalUpdatedAt.getTime(),
      );

      jest.useRealTimers();
    });
  });

  describe('verifyEmail', () => {
    let user: User;

    beforeEach(() => {
      user = User.create({
        email: validEmail,
        password: validPassword,
        name: 'John Doe',
      }).getValue();
      user.generateEmailVerificationToken();
    });

    // Test 15: Verificar email exitosamente
    it('debe verificar el email y limpiar el token de verificación', () => {
      expect(user.isEmailVerified).toBe(false);
      expect(user.emailVerificationToken).toBeDefined();

      const originalUpdatedAt = user.updatedAt;

      jest.useFakeTimers();
      jest.advanceTimersByTime(1);

      user.verifyEmail();

      expect(user.isEmailVerified).toBe(true);
      expect(user.emailVerificationToken).toBeUndefined();
      expect(user.updatedAt.getTime()).toBeGreaterThan(
        originalUpdatedAt.getTime(),
      );

      jest.useRealTimers();
    });
  });

  describe('generateEmailVerificationToken', () => {
    let user: User;

    beforeEach(() => {
      user = User.create({
        email: validEmail,
        password: validPassword,
        name: 'John Doe',
      }).getValue();
    });

    // Test 16: Generar token de verificación de email
    it('debe generar un token de verificación único', () => {
      const token = user.generateEmailVerificationToken();

      expect(token).toBeDefined();
      expect(token.length).toBeGreaterThan(0);
      expect(user.emailVerificationToken).toBe(token);
    });

    // Test 17: Generar nuevo token reemplaza el anterior
    it('debe reemplazar el token anterior cuando se genera uno nuevo', () => {
      const token1 = user.generateEmailVerificationToken();
      const token2 = user.generateEmailVerificationToken();

      expect(token1).not.toBe(token2);
      expect(user.emailVerificationToken).toBe(token2);
    });
  });

  describe('generatePasswordResetToken', () => {
    let user: User;

    beforeEach(() => {
      user = User.create({
        email: validEmail,
        password: validPassword,
        name: 'John Doe',
      }).getValue();
    });

    // Test 18: Generar token de reset de password
    it('debe generar un token de reset con expiración en 1 hora', () => {
      const now = new Date();
      jest.useFakeTimers();
      jest.setSystemTime(now);

      const token = user.generatePasswordResetToken();

      expect(token).toBeDefined();
      expect(token.length).toBeGreaterThan(0);
      expect(user.passwordResetToken).toBe(token);
      expect(user.passwordResetExpires).toBeDefined();

      const expectedExpiry = new Date(now.getTime() + 3600000); // 1 hora
      expect(user.passwordResetExpires?.getTime()).toBe(
        expectedExpiry.getTime(),
      );

      jest.useRealTimers();
    });
  });

  describe('isPasswordResetTokenValid', () => {
    let user: User;
    let validToken: string;

    beforeEach(() => {
      user = User.create({
        email: validEmail,
        password: validPassword,
        name: 'John Doe',
      }).getValue();
      validToken = user.generatePasswordResetToken();
    });

    // Test 19: Token válido y no expirado
    it('debe retornar true para token válido y no expirado', () => {
      const isValid = user.isPasswordResetTokenValid(validToken);

      expect(isValid).toBe(true);
    });

    // Test 20: Token inválido
    it('debe retornar false para token inválido', () => {
      const isValid = user.isPasswordResetTokenValid('invalid-token');

      expect(isValid).toBe(false);
    });

    // Test 21: Token expirado
    it('debe retornar false para token expirado', () => {
      jest.useFakeTimers();
      jest.advanceTimersByTime(3600001); // Avanzar más de 1 hora

      const isValid = user.isPasswordResetTokenValid(validToken);

      expect(isValid).toBe(false);

      jest.useRealTimers();
    });

    // Test 22: Sin token generado
    it('debe retornar false cuando no hay token generado', () => {
      const newUser = User.create({
        email: validEmail,
        password: validPassword,
        name: 'Jane Doe',
      }).getValue();

      const isValid = newUser.isPasswordResetTokenValid('any-token');

      expect(isValid).toBe(false);
    });
  });

  describe('immutability', () => {
    // Test 23: Las propiedades readonly no deben tener setters
    it('no debe permitir modificación de propiedades readonly', () => {
      const user = User.create({
        email: validEmail,
        password: validPassword,
        name: 'John Doe',
      }).getValue();

      // The id property should exist as a getter
      expect(user.id).toBeDefined();
      expect(typeof user.id).toBe('string');

      // Attempting to set readonly properties should throw in strict mode
      expect(() => {
        (user as any).id = 'new-id';
      }).toThrow();
    });
  });

  describe('business rules', () => {
    // Test 24: Usuario nuevo siempre empieza sin verificación de email
    it('debe crear usuarios nuevos con email sin verificar', () => {
      const userOrError = User.create({
        email: validEmail,
        password: validPassword,
        name: 'John Doe',
        isEmailVerified: true, // Intentar forzar verificación
      });

      const user = userOrError.getValue();
      expect(user.isEmailVerified).toBe(false); // Debe ignorar el valor proporcionado
    });

    // Test 25: Los IDs deben ser únicos
    it('debe generar IDs únicos para usuarios diferentes', () => {
      const user1 = User.create({
        email: validEmail,
        password: validPassword,
        name: 'User 1',
      }).getValue();

      const email2 = Email.create('user2@example.com').getValue();
      const user2 = User.create({
        email: email2,
        password: validPassword,
        name: 'User 2',
      }).getValue();

      expect(user1.id).not.toBe(user2.id);
    });
  });
});
