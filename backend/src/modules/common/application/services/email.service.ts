import { Injectable } from '@nestjs/common';
import * as nodemailer from 'nodemailer';
import { AppConfig } from '@/core/config/app.config';

export interface EmailTemplate {
  to: string;
  subject: string;
  html: string;
  text?: string;
  from?: string;
}

export interface EmailVerificationData {
  email: string;
  firstName: string;
  verificationUrl: string;
  expiresIn: string;
}

export interface PasswordResetData {
  email: string;
  firstName: string;
  resetUrl: string;
  expiresIn: string;
}

export interface WelcomeEmailData {
  email: string;
  firstName: string;
  lastName: string;
  loginUrl: string;
}

@Injectable()
export class EmailService {
  private transporter: nodemailer.Transporter;
  private fromAddress: string;
  private frontendUrl: string;

  constructor(
    private readonly appConfig: AppConfig
  ) {
    this.initializeTransporter();
    this.frontendUrl = this.appConfig.frontendUrl;
  }

  /**
   * Initialize the email transporter based on configuration
   */
  private initializeTransporter(): void {
    const emailConfig = this.appConfig.emailConfig;
    this.fromAddress = emailConfig.from;

    if (emailConfig.provider === 'smtp') {
      // SMTP configuration (works with Mailhog in development)
      this.transporter = nodemailer.createTransport({
        host: emailConfig.host,
        port: emailConfig.port,
        secure: emailConfig.secure,
        auth: emailConfig.auth ? {
          user: emailConfig.auth.user,
          pass: emailConfig.auth.pass
        } : undefined,
        // Additional options for better compatibility
        tls: {
          rejectUnauthorized: false // Allow self-signed certificates in development
        }
      });

      // Verify transporter configuration
      this.verifyTransporter();
    }
  }

  /**
   * Verify that the transporter is configured correctly
   */
  private async verifyTransporter(): Promise<void> {
    try {
      await this.transporter.verify();
      console.log('Email transporter is ready');
      if (process.env.NODE_ENV === 'development') {
        console.log(`Mailhog Web UI available at http://localhost:8025`);
      }
    } catch (error) {
      console.error('Email transporter verification failed:', error);
      // In development, this might be okay if Mailhog isn't running yet
      if (process.env.NODE_ENV !== 'development') {
        throw error;
      }
    }
  }

  /**
   * Send verification email to user
   */
  async sendVerificationEmail(data: EmailVerificationData): Promise<void> {
    const template: EmailTemplate = {
      to: data.email,
      subject: 'Verify your Task Manager account',
      html: this.getVerificationEmailHtml(data),
      text: this.getVerificationEmailText(data)
    };

    await this.send(template);
  }

  /**
   * Send password reset email to user
   */
  async sendPasswordResetEmail(data: PasswordResetData): Promise<void> {
    const template: EmailTemplate = {
      to: data.email,
      subject: 'Reset your Task Manager password',
      html: this.getPasswordResetEmailHtml(data),
      text: this.getPasswordResetEmailText(data)
    };

    await this.send(template);
  }

  /**
   * Send welcome email to new user
   */
  async sendWelcomeEmail(data: WelcomeEmailData): Promise<void> {
    const template: EmailTemplate = {
      to: data.email,
      subject: 'Welcome to Task Manager!',
      html: this.getWelcomeEmailHtml(data),
      text: this.getWelcomeEmailText(data)
    };

    await this.send(template);
  }

  /**
   * Send generic email
   */
  private async send(template: EmailTemplate): Promise<void> {
    try {
      const mailOptions = {
        from: template.from || this.fromAddress,
        to: template.to,
        subject: template.subject,
        html: template.html,
        text: template.text
      };

      const result = await this.transporter.sendMail(mailOptions);
      console.log('Email sent successfully:', {
        to: template.to,
        subject: template.subject,
        messageId: result.messageId
      });

      if (process.env.NODE_ENV === 'development') {
        console.log(`View email in Mailhog: http://localhost:8025`);
      }
    } catch (error) {
      console.error('Failed to send email:', error);
      // In production, you might want to retry or use a queue
      throw new Error(`Email delivery failed: ${(error as any).message}`);
    }
  }

  // Email Templates

  private getVerificationEmailHtml(data: EmailVerificationData): string {
    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Verify your email</title>
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; border-radius: 10px 10px 0 0; text-align: center; }
            .content { background: white; padding: 30px; border: 1px solid #e1e1e1; border-radius: 0 0 10px 10px; }
            .button { display: inline-block; padding: 12px 30px; background: #667eea; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
            .footer { margin-top: 30px; padding-top: 20px; border-top: 1px solid #e1e1e1; font-size: 14px; color: #666; }
            .warning { background: #fff3cd; border: 1px solid #ffc107; padding: 10px; border-radius: 5px; margin: 20px 0; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Welcome to Task Manager!</h1>
            </div>
            <div class="content">
              <h2>Hi ${data.firstName},</h2>
              <p>Thank you for signing up for Task Manager. To get started, please verify your email address by clicking the button below:</p>

              <div style="text-align: center;">
                <a href="${data.verificationUrl}" class="button">Verify Email Address</a>
              </div>

              <p>Or copy and paste this link into your browser:</p>
              <p style="word-break: break-all; background: #f5f5f5; padding: 10px; border-radius: 5px;">
                ${data.verificationUrl}
              </p>

              <div class="warning">
                <strong>� Important:</strong> This verification link will expire in ${data.expiresIn}.
              </div>

              <p>If you didn't create an account with Task Manager, please ignore this email.</p>

              <div class="footer">
                <p>Best regards,<br>The Task Manager Team</p>
                <p style="font-size: 12px; color: #999;">
                  This is an automated message. Please do not reply to this email.
                </p>
              </div>
            </div>
          </div>
        </body>
      </html>
    `;
  }

  private getVerificationEmailText(data: EmailVerificationData): string {
    return `
Hi ${data.firstName},

Thank you for signing up for Task Manager. To get started, please verify your email address by clicking the link below:

${data.verificationUrl}

This verification link will expire in ${data.expiresIn}.

If you didn't create an account with Task Manager, please ignore this email.

Best regards,
The Task Manager Team
    `.trim();
  }

  private getPasswordResetEmailHtml(data: PasswordResetData): string {
    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Reset your password</title>
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; border-radius: 10px 10px 0 0; text-align: center; }
            .content { background: white; padding: 30px; border: 1px solid #e1e1e1; border-radius: 0 0 10px 10px; }
            .button { display: inline-block; padding: 12px 30px; background: #667eea; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
            .footer { margin-top: 30px; padding-top: 20px; border-top: 1px solid #e1e1e1; font-size: 14px; color: #666; }
            .warning { background: #fff3cd; border: 1px solid #ffc107; padding: 10px; border-radius: 5px; margin: 20px 0; }
            .security-note { background: #d1ecf1; border: 1px solid #bee5eb; padding: 10px; border-radius: 5px; margin: 20px 0; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Password Reset Request</h1>
            </div>
            <div class="content">
              <h2>Hi ${data.firstName},</h2>
              <p>We received a request to reset your Task Manager password. Click the button below to create a new password:</p>

              <div style="text-align: center;">
                <a href="${data.resetUrl}" class="button">Reset Password</a>
              </div>

              <p>Or copy and paste this link into your browser:</p>
              <p style="word-break: break-all; background: #f5f5f5; padding: 10px; border-radius: 5px;">
                ${data.resetUrl}
              </p>

              <div class="warning">
                <strong>� Important:</strong> This password reset link will expire in ${data.expiresIn}.
              </div>

              <div class="security-note">
                <strong>= Security Note:</strong> If you didn't request this password reset, please ignore this email. Your password will remain unchanged.
              </div>

              <div class="footer">
                <p>Best regards,<br>The Task Manager Team</p>
                <p style="font-size: 12px; color: #999;">
                  For security reasons, this is an automated message. Please do not reply to this email.
                </p>
              </div>
            </div>
          </div>
        </body>
      </html>
    `;
  }

  private getPasswordResetEmailText(data: PasswordResetData): string {
    return `
Hi ${data.firstName},

We received a request to reset your Task Manager password. Click the link below to create a new password:

${data.resetUrl}

This password reset link will expire in ${data.expiresIn}.

If you didn't request this password reset, please ignore this email. Your password will remain unchanged.

Best regards,
The Task Manager Team
    `.trim();
  }

  private getWelcomeEmailHtml(data: WelcomeEmailData): string {
    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Welcome to Task Manager</title>
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; border-radius: 10px 10px 0 0; text-align: center; }
            .content { background: white; padding: 30px; border: 1px solid #e1e1e1; border-radius: 0 0 10px 10px; }
            .button { display: inline-block; padding: 12px 30px; background: #667eea; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
            .feature { margin: 20px 0; padding: 15px; background: #f8f9fa; border-radius: 5px; }
            .feature h3 { margin-top: 0; color: #667eea; }
            .footer { margin-top: 30px; padding-top: 20px; border-top: 1px solid #e1e1e1; font-size: 14px; color: #666; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1><� Welcome to Task Manager!</h1>
            </div>
            <div class="content">
              <h2>Hi ${data.firstName} ${data.lastName},</h2>
              <p>Your email has been verified and your account is now active! We're excited to have you on board.</p>

              <p>Task Manager helps you organize your work, collaborate with teams, and boost your productivity. Here's what you can do:</p>

              <div class="feature">
                <h3>=� Organize Tasks</h3>
                <p>Create, prioritize, and track tasks with ease. Set due dates, add tags, and never miss a deadline.</p>
              </div>

              <div class="feature">
                <h3>=e Collaborate</h3>
                <p>Work together with your team. Share projects, assign tasks, and keep everyone on the same page.</p>
              </div>

              <div class="feature">
                <h3>=� Track Progress</h3>
                <p>Monitor your productivity with insights and analytics. See where your time goes and optimize your workflow.</p>
              </div>

              <div style="text-align: center;">
                <a href="${data.loginUrl}" class="button">Get Started</a>
              </div>

              <p><strong>Your FREE plan includes:</strong></p>
              <ul>
                <li>Up to 100 active tasks</li>
                <li>3 projects</li>
                <li>5GB storage</li>
                <li>Basic productivity analytics</li>
              </ul>

              <p>Need help getting started? Check out our <a href="${this.frontendUrl}/help">help center</a> or reply to this email.</p>

              <div class="footer">
                <p>Happy organizing!<br>The Task Manager Team</p>
                <p style="font-size: 12px; color: #999;">
                  Follow us on social media for tips and updates!
                </p>
              </div>
            </div>
          </div>
        </body>
      </html>
    `;
  }

  private getWelcomeEmailText(data: WelcomeEmailData): string {
    return `
Hi ${data.firstName} ${data.lastName},

Welcome to Task Manager! <�

Your email has been verified and your account is now active. We're excited to have you on board.

Task Manager helps you organize your work, collaborate with teams, and boost your productivity.

Here's what you can do:
- Organize Tasks: Create, prioritize, and track tasks with ease
- Collaborate: Work together with your team
- Track Progress: Monitor your productivity with insights

Your FREE plan includes:
- Up to 100 active tasks
- 3 projects
- 5GB storage
- Basic productivity analytics

Get started now: ${data.loginUrl}

Need help? Visit our help center at ${this.frontendUrl}/help

Happy organizing!
The Task Manager Team
    `.trim();
  }
}