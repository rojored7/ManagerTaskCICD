import { Module } from '@nestjs/common';
import { IUserRepository } from './application/ports/user.repository.interface';

// Mock implementation for development
class MockUserRepository implements IUserRepository {
  async save(user: any): Promise<any> {
    return user;
  }

  async findById(id: string): Promise<any> {
    return null;
  }

  async findByEmail(email: any): Promise<any> {
    return null;
  }

  async exists(email: any): Promise<boolean> {
    return false;
  }

  async delete(id: string): Promise<boolean> {
    return true;
  }
}

@Module({
  providers: [
    {
      provide: 'IUserRepository',
      useClass: MockUserRepository,
    },
  ],
  exports: ['IUserRepository'],
})
export class UserModule {}