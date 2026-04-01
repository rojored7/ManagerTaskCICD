import { Test, TestingModule } from '@nestjs/testing';
import { EmailService } from './email.service';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

// Mock nodemailer at module level
jest.mock('nodemailer', () => ({
  createTransport: jest.fn(),
}));

describe('EmailService - Branch Coverage', () => {
  let createTransportMock: jest.Mock;

  beforeEach(() => {
    jest.clearAllMocks();
    createTransportMock = nodemailer.createTransport as jest.Mock;
    createTransportMock.mockReturnValue({
      sendMail: jest.fn().mockResolvedValue({ messageId: 'test-id' }),
    });
  });

  describe('constructor authentication branches', () => {
    it('should configure transporter WITH authentication when SMTP_USER AND SMTP_PASS are provided', async () => {
      const module: TestingModule = await Test.createTestingModule({
        providers: [
          EmailService,
          {
            provide: ConfigService,
            useValue: {
              get: jest.fn((key: string, defaultValue?: any) => {
                const config: Record<string, any> = {
                  SMTP_HOST: 'smtp.gmail.com',
                  SMTP_PORT: 587,
                  SMTP_USER: 'user@example.com',
                  SMTP_PASS: 'password123',
                  SMTP_FROM: 'noreply@example.com',
                  SMTP_FROM_NAME: 'Test App',
                };
                return config[key] !== undefined ? config[key] : defaultValue;
              }),
            },
          },
        ],
      }).compile();

      const service = module.get<EmailService>(EmailService);

      expect(createTransportMock).toHaveBeenCalledWith(
        expect.objectContaining({
          host: 'smtp.gmail.com',
          port: 587,
          secure: false,
          auth: {
            user: 'user@example.com',
            pass: 'password123',
          },
        }),
      );
    });

    it('should configure transporter WITHOUT authentication when SMTP_USER is empty', async () => {
      const module: TestingModule = await Test.createTestingModule({
        providers: [
          EmailService,
          {
            provide: ConfigService,
            useValue: {
              get: jest.fn((key: string, defaultValue?: any) => {
                const config: Record<string, any> = {
                  SMTP_HOST: 'localhost',
                  SMTP_PORT: 1025,
                  SMTP_USER: '',
                  SMTP_PASS: 'password123',
                  SMTP_FROM: 'noreply@example.com',
                  SMTP_FROM_NAME: 'Test App',
                };
                return config[key] !== undefined ? config[key] : defaultValue;
              }),
            },
          },
        ],
      }).compile();

      const service = module.get<EmailService>(EmailService);

      expect(createTransportMock).toHaveBeenCalledWith(
        expect.objectContaining({
          host: 'localhost',
          port: 1025,
          secure: false,
          auth: undefined,
        }),
      );
    });

    it('should configure transporter WITHOUT authentication when SMTP_PASS is empty', async () => {
      const module: TestingModule = await Test.createTestingModule({
        providers: [
          EmailService,
          {
            provide: ConfigService,
            useValue: {
              get: jest.fn((key: string, defaultValue?: any) => {
                const config: Record<string, any> = {
                  SMTP_HOST: 'localhost',
                  SMTP_PORT: 1025,
                  SMTP_USER: 'user@example.com',
                  SMTP_PASS: '',
                  SMTP_FROM: 'noreply@example.com',
                  SMTP_FROM_NAME: 'Test App',
                };
                return config[key] !== undefined ? config[key] : defaultValue;
              }),
            },
          },
        ],
      }).compile();

      const service = module.get<EmailService>(EmailService);

      expect(createTransportMock).toHaveBeenCalledWith(
        expect.objectContaining({
          host: 'localhost',
          port: 1025,
          secure: false,
          auth: undefined,
        }),
      );
    });

    it('should use default values when config values are not provided', async () => {
      const module: TestingModule = await Test.createTestingModule({
        providers: [
          EmailService,
          {
            provide: ConfigService,
            useValue: {
              get: jest.fn((key: string, defaultValue?: any) => defaultValue),
            },
          },
        ],
      }).compile();

      const service = module.get<EmailService>(EmailService);

      expect(createTransportMock).toHaveBeenCalledWith(
        expect.objectContaining({
          host: 'localhost',
          port: 1025,
          secure: false,
          auth: undefined,
        }),
      );
    });
  });
});
