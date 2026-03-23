import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
// import Redis from 'ioredis';

// Mock Redis service for development without actual Redis
@Injectable()
export class RedisService implements OnModuleDestroy {
  private cache = new Map<string, { value: string; expiry?: number }>();

  constructor(private readonly configService: ConfigService) {
    console.log('Using in-memory Redis mock for development');
  }

  async set(key: string, value: string, ttl?: number): Promise<void> {
    const expiry = ttl ? Date.now() + ttl * 1000 : undefined;
    this.cache.set(key, { value, expiry });
  }

  async get(key: string): Promise<string | null> {
    const item = this.cache.get(key);
    if (!item) return null;

    if (item.expiry && Date.now() > item.expiry) {
      this.cache.delete(key);
      return null;
    }

    return item.value;
  }

  async del(key: string): Promise<number> {
    return this.cache.delete(key) ? 1 : 0;
  }

  async exists(key: string): Promise<boolean> {
    return this.cache.has(key);
  }

  async expire(key: string, seconds: number): Promise<boolean> {
    const item = this.cache.get(key);
    if (item) {
      item.expiry = Date.now() + seconds * 1000;
      return true;
    }
    return false;
  }

  async ttl(key: string): Promise<number> {
    const item = this.cache.get(key);
    if (!item || !item.expiry) return -1;
    return Math.max(0, Math.floor((item.expiry - Date.now()) / 1000));
  }

  async onModuleDestroy() {
    // Nothing to clean up in mock implementation
  }
}
