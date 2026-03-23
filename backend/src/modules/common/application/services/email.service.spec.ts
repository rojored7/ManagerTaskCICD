import { Test, TestingModule } from '@nestjs/testing';
import { EmailService } from './email.service';
import { ConfigService } from '@nestjs/config';

describe('EmailService', () => {
  let service: EmailService;
  let mockTransporter: any;

  beforeEach(async () => {
    mockTransporter = {
      sendMail: jest.fn().mockResolvedValue({ messageId: 'test-message-id' }),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        EmailService,
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn((key: string) => {
              const config = {
                SMTP_HOST: 'localhost',
                SMTP_PORT: 1025,
                SMTP_USER: '',
                SMTP_PASS: '',
                SMTP_FROM: 'noreply@taskmanager.local',
                SMTP_FROM_NAME: 'Task Manager',
              };
              return config[key];
            }),
          },
        },
      ],
    }).compile();

    service = module.get<EmailService>(EmailService);
    // Mock the transporter
    (service as any).transporter = mockTransporter;
  });

  describe('sendVerificationEmail', () => {
    it('debe enviar email de verificación con token válido', async () => {
      const email = 'test@example.com';
      const token = 'verification-token-123';

      await service.sendVerificationEmail(email, token);

      expect(mockTransporter.sendMail).toHaveBeenCalledWith(
        expect.objectContaining({
          to: email,
          subject: expect.stringContaining('Verif'),
          html: expect.stringContaining(token),
        }),
      );
    });

    it('debe incluir link de verificación en el email', async () => {
      const email = 'test@example.com';
      const token = 'verification-token-123';

      await service.sendVerificationEmail(email, token);

      const call = mockTransporter.sendMail.mock.calls[0][0];
      expect(call.html).toContain('verify');
      expect(call.html).toContain(token);
    });

    it('debe retornar messageId después de enviar', async () => {
      const result = await service.sendVerificationEmail(
        'test@example.com',
        'token-123',
      );

      expect(result).toBeDefined();
      expect(result.messageId).toBe('test-message-id');
    });
  });

  describe('sendPasswordResetEmail', () => {
    it('debe enviar email de reset de password', async () => {
      const email = 'test@example.com';
      const token = 'reset-token-123';

      await service.sendPasswordResetEmail(email, token);

      expect(mockTransporter.sendMail).toHaveBeenCalledWith(
        expect.objectContaining({
          to: email,
          subject: expect.stringContaining('Password'),
          html: expect.stringContaining(token),
        }),
      );
    });

    it('debe incluir link de reset en el email', async () => {
      const email = 'test@example.com';
      const token = 'reset-token-123';

      await service.sendPasswordResetEmail(email, token);

      const call = mockTransporter.sendMail.mock.calls[0][0];
      expect(call.html).toContain('reset');
      expect(call.html).toContain(token);
    });
  });

  describe('sendWelcomeEmail', () => {
    it('debe enviar email de bienvenida', async () => {
      const email = 'test@example.com';
      const name = 'John Doe';

      await service.sendWelcomeEmail(email, name);

      expect(mockTransporter.sendMail).toHaveBeenCalledWith(
        expect.objectContaining({
          to: email,
          subject: expect.stringContaining('Welcome'),
          html: expect.stringContaining(name),
        }),
      );
    });

    it('debe personalizar el email con el nombre del usuario', async () => {
      const email = 'test@example.com';
      const name = 'John Doe';

      await service.sendWelcomeEmail(email, name);

      const call = mockTransporter.sendMail.mock.calls[0][0];
      expect(call.html).toContain(name);
    });
  });

  describe('error handling', () => {
    it('debe manejar errores al enviar email', async () => {
      mockTransporter.sendMail.mockRejectedValueOnce(
        new Error('SMTP connection failed'),
      );

      await expect(
        service.sendVerificationEmail('test@example.com', 'token'),
      ).rejects.toThrow();
    });

    it('debe validar email address', async () => {
      await expect(
        service.sendVerificationEmail('invalid-email', 'token'),
      ).rejects.toThrow();
    });
  });
});
