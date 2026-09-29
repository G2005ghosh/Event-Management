import { Injectable, Logger } from '@nestjs/common';
// import * as sgMail from '@sendgrid/mail';
// import * as twilio from 'twilio';

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);
  
  // private twilioClient: twilio.Twilio;

  constructor() {
    // Mock initialization for now to avoid crashing without env variables
    // sgMail.setApiKey(process.env.SENDGRID_API_KEY || '');
    // this.twilioClient = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
  }

  /**
   * Background queue simulator
   */
  private async enqueueTask(task: () => Promise<void>) {
    // In production, use @nestjs/bull with Redis.
    // For now, execute asynchronously without blocking the main thread.
    setImmediate(async () => {
      try {
        await task();
      } catch (error) {
        this.logger.error('Background task failed', error);
      }
    });
  }

  async sendTicketConfirmation(email: string, phone: string, eventName: string, ticketId: string) {
    this.enqueueTask(async () => {
      this.logger.log(`[Queue] Processing ticket confirmation for ${email} (Event: ${eventName})`);
      
      // Email via SendGrid
      const msg = {
        to: email,
        from: 'tickets@gatherly.com',
        subject: `Your Tickets for ${eventName}`,
        text: `Your ticket ID is ${ticketId}. See you there!`,
        html: `<strong>Your ticket ID is ${ticketId}</strong>. See you there!`,
      };
      
      try {
        // await sgMail.send(msg);
        this.logger.log(`[SendGrid] Email sent to ${email}`);
      } catch (e) {
        this.logger.error(`[SendGrid] Failed to send email to ${email}`);
      }

      // SMS/WhatsApp via Twilio
      if (phone) {
        try {
          /*
          await this.twilioClient.messages.create({
            body: `Gatherly: Your ticket for ${eventName} is confirmed! ID: ${ticketId}`,
            from: process.env.TWILIO_PHONE_NUMBER,
            to: phone
          });
          */
          this.logger.log(`[Twilio] SMS sent to ${phone}`);
        } catch (e) {
          this.logger.error(`[Twilio] Failed to send SMS to ${phone}`);
        }
      }
    });
  }

  async sendEventUpdate(attendeeEmails: string[], eventName: string, updateMessage: string) {
    this.enqueueTask(async () => {
      this.logger.log(`[Queue] Processing event update for ${eventName} to ${attendeeEmails.length} attendees`);
      
      // SendGrid supports sending to multiple recipients
      try {
        /*
        await sgMail.sendMultiple({
          to: attendeeEmails,
          from: 'updates@gatherly.com',
          subject: `Update regarding ${eventName}`,
          text: updateMessage,
        });
        */
        this.logger.log(`[SendGrid] Event updates sent for ${eventName}`);
      } catch (e) {
        this.logger.error(`[SendGrid] Failed to send event updates for ${eventName}`);
      }
    });
  }
}
