import { User } from './user.entity';
import { Email } from '../value-objects/email.vo';
import { Password } from '../value-objects/password.vo';

describe('User Entity', () => {
  describe('Creación de usuario', () => {
    it('debe crear usuario con datos válidos', () => {
      const email = Email.create('test@example.com').getValue();
      const password = Password.create('Test1234').getValue();

      const user = User.create({
        email,
        password,
        name: 'Test User',
      });

      expect(user.isSuccess).toBe(true);
      expect(user.getValue().email.value).toBe('test@example.com');
      expect(user.getValue().name).toBe('Test User');
      expect(user.getValue().isVerified).toBe(false);
    });

    it('debe crear usuario con valores por defecto', () => {
      const email = Email.create('test@example.com').getValue();
      const password = Password.create('Test1234').getValue();

      const user = User.create({ email, password, name: 'Test' }).getValue();

      expect(user.isVerified).toBe(false);
      expect(user.createdAt).toBeDefined();
      expect(user.updatedAt).toBeDefined();
    });
  });

  describe('Validaciones de negocio', () => {
    it('debe rechazar nombre vacío', () => {
      const email = Email.create('test@example.com').getValue();
      const password = Password.create('Test1234').getValue();

      const user = User.create({ email, password, name: '' });

      expect(user.isFailure).toBe(true);
      expect(user.error).toContain('Name cannot be empty');
    });

    it('debe rechazar nombre >100 caracteres', () => {
      const email = Email.create('test@example.com').getValue();
      const password = Password.create('Test1234').getValue();

      const user = User.create({
        email,
        password,
        name: 'a'.repeat(101)
      });

      expect(user.isFailure).toBe(true);
      expect(user.error).toContain('Name cannot exceed 100 characters');
    });
  });

  describe('Métodos de usuario', () => {
    it('debe poder verificar email', () => {
      const email = Email.create('test@example.com').getValue();
      const password = Password.create('Test1234').getValue();
      const user = User.create({ email, password, name: 'Test' }).getValue();

      user.verifyEmail();

      expect(user.isVerified).toBe(true);
    });

    it('debe poder cambiar password', async () => {
      const email = Email.create('test@example.com').getValue();
      const password = Password.create('Test1234').getValue();
      const user = User.create({ email, password, name: 'Test' }).getValue();

      const newPassword = Password.create('NewPass123').getValue();
      user.changePassword(newPassword);

      expect(user.password).toBe(newPassword);
    });
  });
});