import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { EmailService } from './email.service';

describe('EmailService', () => {
  let service: EmailService;
  let configService: ConfigService;

  const mockConfigService = {
    get: jest.fn((key: string) => {
      const config = {
        'email.from': 'noreply@example.com',
        'email.fromName': 'Task Manager',
        'email.provider': 'smtp',
        'smtp.host': 'smtp.example.com',
        'smtp.port': 587,
        'smtp.secure': false,
        'smtp.user': 'test@example.com',
        'smtp.pass': 'password',
      };
      return config[key];
    }),
  };

  // Mock nodemailer
  const mockTransporter = {
    sendMail: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        EmailService,
        {
          provide: ConfigService,
          useValue: mockConfigService,
        },
      ],
    }).compile();

    service = module.get<EmailService>(EmailService);
    configService = module.get<ConfigService>(ConfigService);

    // Mock the transporter creation
    (service as any).transporter = mockTransporter;

    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('sendEmail', () => {
    it('should send email successfully', async () => {
      const emailOptions = {
        to: 'user@example.com',
        subject: 'Test Email',
        html: '<p>Test content</p>',
      };

      mockTransporter.sendMail.mockResolvedValue({
        messageId: 'test-message-id',
        accepted: ['user@example.com'],
      });

      await service.sendEmail(emailOptions);

      expect(mockTransporter.sendMail).toHaveBeenCalledWith({
        from: '"Task Manager" <noreply@example.com>',
        to: emailOptions.to,
        subject: emailOptions.subject,
        html: emailOptions.html,
      });
    });

    it('should send email with text content', async () => {
      const emailOptions = {
        to: 'user@example.com',
        subject: 'Test Email',
        text: 'Plain text content',
      };

      mockTransporter.sendMail.mockResolvedValue({
        messageId: 'test-message-id',
      });

      await service.sendEmail(emailOptions);

      expect(mockTransporter.sendMail).toHaveBeenCalledWith({
        from: '"Task Manager" <noreply@example.com>',
        to: emailOptions.to,
        subject: emailOptions.subject,
        text: emailOptions.text,
      });
    });

    it('should handle email sending failure', async () => {
      const emailOptions = {
        to: 'user@example.com',
        subject: 'Test Email',
        html: '<p>Test content</p>',
      };

      mockTransporter.sendMail.mockRejectedValue(
        new Error('SMTP connection failed')
      );

      await expect(service.sendEmail(emailOptions)).rejects.toThrow(
        'SMTP connection failed'
      );
    });

    it('should send email to multiple recipients', async () => {
      const emailOptions = {
        to: ['user1@example.com', 'user2@example.com'],
        subject: 'Test Email',
        html: '<p>Test content</p>',
      };

      mockTransporter.sendMail.mockResolvedValue({
        messageId: 'test-message-id',
        accepted: ['user1@example.com', 'user2@example.com'],
      });

      await service.sendEmail(emailOptions);

      expect(mockTransporter.sendMail).toHaveBeenCalledWith({
        from: '"Task Manager" <noreply@example.com>',
        to: emailOptions.to,
        subject: emailOptions.subject,
        html: emailOptions.html,
      });
    });
  });

  describe('sendVerificationEmail', () => {
    it('should send verification email with correct template', async () => {
      const email = 'user@example.com';
      const token = 'verification-token-123';
      const firstName = 'John';

      mockTransporter.sendMail.mockResolvedValue({
        messageId: 'test-message-id',
      });

      await service.sendVerificationEmail(email, token, firstName);

      expect(mockTransporter.sendMail).toHaveBeenCalledWith(
        expect.objectContaining({
          to: email,
          subject: 'Verify your email address',
          html: expect.stringContaining('verification-token-123'),
        })
      );
    });
  });

  describe('sendPasswordResetEmail', () => {
    it('should send password reset email with correct template', async () => {
      const email = 'user@example.com';
      const token = 'reset-token-123';
      const firstName = 'John';

      mockTransporter.sendMail.mockResolvedValue({
        messageId: 'test-message-id',
      });

      await service.sendPasswordResetEmail(email, token, firstName);

      expect(mockTransporter.sendMail).toHaveBeenCalledWith(
        expect.objectContaining({
          to: email,
          subject: 'Reset your password',
          html: expect.stringContaining('reset-token-123'),
        })
      );
    });
  });

  describe('sendWelcomeEmail', () => {
    it('should send welcome email with user details', async () => {
      const email = 'user@example.com';
      const firstName = 'John';

      mockTransporter.sendMail.mockResolvedValue({
        messageId: 'test-message-id',
      });

      await service.sendWelcomeEmail(email, firstName);

      expect(mockTransporter.sendMail).toHaveBeenCalledWith(
        expect.objectContaining({
          to: email,
          subject: 'Welcome to Task Manager',
          html: expect.stringContaining(firstName),
        })
      );
    });
  });

  describe('sendTaskReminderEmail', () => {
    it('should send task reminder email', async () => {
      const email = 'user@example.com';
      const taskTitle = 'Complete project';
      const dueDate = new Date('2024-12-31');
      const firstName = 'John';

      mockTransporter.sendMail.mockResolvedValue({
        messageId: 'test-message-id',
      });

      await service.sendTaskReminderEmail(email, taskTitle, dueDate, firstName);

      expect(mockTransporter.sendMail).toHaveBeenCalledWith(
        expect.objectContaining({
          to: email,
          subject: expect.stringContaining('Task Reminder'),
          html: expect.stringContaining(taskTitle),
        })
      );
    });
  });

  describe('sendAccountLockedEmail', () => {
    it('should send account locked notification', async () => {
      const email = 'user@example.com';
      const firstName = 'John';
      const unlockTime = new Date();

      mockTransporter.sendMail.mockResolvedValue({
        messageId: 'test-message-id',
      });

      await service.sendAccountLockedEmail(email, firstName, unlockTime);

      expect(mockTransporter.sendMail).toHaveBeenCalledWith(
        expect.objectContaining({
          to: email,
          subject: 'Account Security Alert',
          html: expect.stringContaining('locked'),
        })
      );
    });
  });

  describe('Email templates', () => {
    it('should use correct HTML template for verification email', async () => {
      const email = 'user@example.com';
      const token = 'test-token';
      const firstName = 'John';

      mockTransporter.sendMail.mockImplementation((options) => {
        // Verify the HTML contains expected elements
        expect(options.html).toContain('<html>');
        expect(options.html).toContain('</html>');
        expect(options.html).toContain(firstName);
        expect(options.html).toContain(token);
        return Promise.resolve({ messageId: 'test-id' });
      });

      await service.sendVerificationEmail(email, token, firstName);
    });

    it('should handle missing firstName gracefully', async () => {
      const email = 'user@example.com';
      const token = 'test-token';

      mockTransporter.sendMail.mockResolvedValue({
        messageId: 'test-message-id',
      });

      await service.sendVerificationEmail(email, token);

      expect(mockTransporter.sendMail).toHaveBeenCalledWith(
        expect.objectContaining({
          html: expect.stringContaining('Dear User'),
        })
      );
    });
  });

  describe('Email rate limiting', () => {
    it('should respect rate limits for same recipient', async () => {
      const email = 'user@example.com';

      // Simulate rate limiting
      service['rateLimitCheck'] = jest.fn().mockReturnValue(false);

      await expect(
        service.sendEmail({
          to: email,
          subject: 'Test',
          html: '<p>Test</p>',
        })
      ).rejects.toThrow('Rate limit exceeded');
    });
  });
});