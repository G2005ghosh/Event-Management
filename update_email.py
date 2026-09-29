import re

content = """import { Injectable, Logger } from '@nestjs/common';
import * as nodemailer from 'nodemailer';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class EmailService {
  private transporter: nodemailer.Transporter;
  private readonly logger = new Logger(EmailService.name);

  constructor(private configService: ConfigService) {}

  async sendWelcomeEmail(to: string, name: string) {
    const subject = 'Welcome to Gatherly!';
    const html = `
      <h1>Hi ${name},</h1>
      <p>Welcome to Gatherly! We are thrilled to have you on board.</p>
      <p>Start exploring amazing events or host your own epic gatherings.</p>
      <br />
      <p>Cheers,</p>
      <p>The Gatherly Team</p>
    `;
    return this.sendMail(to, subject, html);
  }

  async sendOrganizerInvite(to: string, name: string, defaultPassword?: string) {
    const subject = 'You have been invited to Gatherly as an Organizer!';
    const html = `
      <h1>Hello ${name},</h1>
      <p>You have been invited to join Gatherly as an Organizer.</p>
      ${defaultPassword ? `<p>Your temporary password is: <strong>${defaultPassword}</strong></p>` : ''}
      <p>Please log in and update your password.</p>
      <br />
      <p>Welcome to the platform!</p>
    `;
    return this.sendMail(to, subject, html);
  }
  
  async sendPasswordResetOtp(to: string, name: string, otp: string) {
    const subject = 'Your Password Reset Code';
    const html = `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; background: #fff; padding: 20px; border-radius: 8px;">
        <h2 style="color: #1e293b;">Hello ${name},</h2>
        <p style="color: #475569; font-size: 16px;">We received a request to reset your password. Use the code below to proceed:</p>
        <div style="background: #f1f5f9; padding: 16px; border-radius: 8px; text-align: center; margin: 24px 0;">
          <strong style="font-size: 32px; letter-spacing: 4px; color: #3b82f6;">${otp}</strong>
        </div>
        <p style="color: #475569; font-size: 14px;">This code is valid for 15 minutes. If you did not request a password reset, please ignore this email.</p>
        <br/>
        <p style="color: #94a3b8; font-size: 14px;">The Gatherly Team</p>
      </div>
    `;
    return this.sendMail(to, subject, html);
  }

  async sendTicketConfirmation(to: string, eventName: string, tickets: number, qrCodeData: string) {
    const subject = `Your Tickets for ${eventName}`;
    const html = `
      <h1>🎟️ Ticket Confirmation</h1>
      <p>Thank you for your purchase!</p>
      <p>You have secured <strong>${tickets} ticket(s)</strong> for <strong>${eventName}</strong>.</p>
      <p>Show this email or your Gatherly dashboard at the venue to check-in.</p>
      <p>QR Code Reference: <strong>${qrCodeData}</strong></p>
      <br />
      <p>Enjoy the event!</p>
    `;
    return this.sendMail(to, subject, html);
  }

  private getTransporter() {
    if (!this.transporter) {
      this.transporter = nodemailer.createTransport({
        host: this.configService.get('SMTP_HOST') || 'smtp.ethereal.email',
        port: Number(this.configService.get('SMTP_PORT')) || 587,
        secure: false,
        auth: {
          user: this.configService.get('SMTP_USER'),
          pass: this.configService.get('SMTP_PASS'),
        },
      });
    }
    return this.transporter;
  }

  private async sendMail(to: string, subject: string, html: string) {
    try {
      const user = this.configService.get('SMTP_USER');
      if (!user) {
        this.logger.warn(`Email not sent to ${to} because SMTP_USER is missing in .env`);
        this.logger.debug(`[MOCK EMAIL to ${to}] Subject: ${subject}`);
        return true; 
      }

      const info = await this.getTransporter().sendMail({
        from: this.configService.get('SMTP_FROM') || '"Gatherly Events" <noreply@gatherly.events>',
        to,
        subject,
        html,
      });

      this.logger.log(`Email sent to ${to}: ${info.messageId}`);
      return true;
    } catch (error) {
      this.logger.error(`Failed to send email to ${to}: ${(error as any).message}`);
      throw error; // Propagate error
    }
  }
}"""

with open('backend/src/email/email.service.ts', 'w', encoding='utf-8') as f:
    f.write(content)

print("EmailService updated")
