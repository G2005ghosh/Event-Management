import { Injectable, Logger } from '@nestjs/common';
import * as nodemailer from 'nodemailer';

@Injectable()
export class EmailService {
  private transporter: nodemailer.Transporter;
  private readonly logger = new Logger(EmailService.name);

  constructor() {
    this.transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.ethereal.email',
      port: Number(process.env.SMTP_PORT) || 587,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }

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

  private async sendMail(to: string, subject: string, html: string) {
    try {
      if (!process.env.SMTP_USER) {
        this.logger.warn(`Email not sent to ${to} because SMTP_USER is missing in .env`);
        // We log the email content in dev mode if no SMTP is configured
        this.logger.debug(`[MOCK EMAIL to ${to}] Subject: ${subject}`);
        return true; 
      }

      const info = await this.transporter.sendMail({
        from: process.env.SMTP_FROM || '"Gatherly Events" <noreply@gatherly.events>',
        to,
        subject,
        html,
      });

      this.logger.log(`Email sent to ${to}: ${info.messageId}`);
      return true;
    } catch (error) {
      this.logger.error(`Failed to send email to ${to}: ${(error as any).message}`);
      return false;
    }
  }
}
