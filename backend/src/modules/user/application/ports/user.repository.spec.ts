import { IUserRepository } from './user.repository.interface';
import { User } from '../../domain/entities/user.entity';
import { Email } from '../../domain/value-objects/email.vo';
import { Password } from '../../domain/value-objects/password.vo';
import { Result } from '../../../common/core/result';

// Mock implementation for testing
class MockUserRepository implements IUserRepository {
  private users: Map<string, User> = new Map();

  async save(user: User): Promise<User> {
    this.users.set(user.id, user);
    return user;
  }

  async findByEmail(email: Email): Promise<User | null> {
    for (const user of this.users.values()) {
      if (user.email.equals(email)) {
        return user;
      }
    }
    return null;
  }

  async findById(id: string): Promise<User | null> {
    return this.users.get(id) || null;
  }

  async exists(email: Email): Promise<boolean> {
    return (await this.findByEmail(email)) !== null;
  }

  async delete(id: string): Promise<boolean> {
    return this.users.delete(id);
  }
}

describe('UserRepository Interface', () => {
  let repository: IUserRepository;

  beforeEach(() => {
    repository = new MockUserRepository();
  });

  describe('save', () => {
    it('debe guardar usuario correctamente', async () => {
      const emailResult = Email.create('test@example.com');
      const passwordResult = Password.create('Test1234');

      expect(emailResult.isSuccess).toBe(true);
      expect(passwordResult.isSuccess).toBe(true);

      const email = emailResult.getValue();
      const password = passwordResult.getValue();
      const userResult = User.create({ email, password, name: 'Test User' });

      expect(userResult.isSuccess).toBe(true);
      const user = userResult.getValue();

      const saved = await repository.save(user);

      expect(saved.id).toBe(user.id);
      expect(saved.email.value).toBe('test@example.com');
      expect(saved.name).toBe('Test User');
    });
  });

  describe('findByEmail', () => {
    it('debe encontrar usuario por email', async () => {
      const email = Email.create('test@example.com').getValue();
      const password = Password.create('Test1234').getValue();
      const user = User.create({
        email,
        password,
        name: 'Test User',
      }).getValue();

      await repository.save(user);

      const found = await repository.findByEmail(email);
      expect(found).toBeDefined();
      expect(found!.email.value).toBe('test@example.com');
      expect(found!.name).toBe('Test User');
    });

    it('debe retornar null si no existe', async () => {
      const email = Email.create('notfound@example.com').getValue();
      const found = await repository.findByEmail(email);
      expect(found).toBeNull();
    });
  });

  describe('findById', () => {
    it('debe encontrar usuario por ID', async () => {
      const email = Email.create('test@example.com').getValue();
      const password = Password.create('Test1234').getValue();
      const user = User.create({
        email,
        password,
        name: 'Test User',
      }).getValue();

      await repository.save(user);

      const found = await repository.findById(user.id);
      expect(found).toBeDefined();
      expect(found!.id).toBe(user.id);
      expect(found!.email.value).toBe('test@example.com');
    });

    it('debe retornar null si ID no existe', async () => {
      const found = await repository.findById('non-existent-id');
      expect(found).toBeNull();
    });
  });

  describe('exists', () => {
    it('debe retornar true si usuario existe', async () => {
      const email = Email.create('test@example.com').getValue();
      const password = Password.create('Test1234').getValue();
      const user = User.create({
        email,
        password,
        name: 'Test User',
      }).getValue();

      await repository.save(user);

      const exists = await repository.exists(email);
      expect(exists).toBe(true);
    });

    it('debe retornar false si no existe', async () => {
      const email = Email.create('notfound@example.com').getValue();
      const exists = await repository.exists(email);
      expect(exists).toBe(false);
    });
  });

  describe('delete', () => {
    it('debe eliminar usuario existente', async () => {
      const email = Email.create('test@example.com').getValue();
      const password = Password.create('Test1234').getValue();
      const user = User.create({
        email,
        password,
        name: 'Test User',
      }).getValue();

      await repository.save(user);

      const deleted = await repository.delete(user.id);
      expect(deleted).toBe(true);

      const found = await repository.findById(user.id);
      expect(found).toBeNull();
    });

    it('debe retornar false si usuario no existe', async () => {
      const deleted = await repository.delete('non-existent-id');
      expect(deleted).toBe(false);
    });
  });
});
