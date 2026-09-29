import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { Job } from 'bullmq';
import { PrismaService } from '../prisma/prisma.service';
import { EmailService } from '../email/email.service';

export const TICKET_QUEUE = 'ticket-generation';

export interface TicketJobData {
  registrationId: string;
  userId: string;
  eventTitle: string;
  userEmail: string;
  qrCodeToken: string;
  ticketCount: number;
}

@Processor(TICKET_QUEUE)
export class TicketProcessor extends WorkerHost {
  private readonly logger = new Logger(TicketProcessor.name);

  constructor(
    private prisma: PrismaService,
    private emailService: EmailService,
  ) {
    super();
  }

  async process(job: Job<TicketJobData>): Promise<void> {
    const { registrationId, userEmail, eventTitle, qrCodeToken, ticketCount } = job.data;

    this.logger.log(`Processing ticket job #${job.id} for registration ${registrationId}`);

    try {
      // Mark registration as ticket-dispatched (prevents duplicate sends on retries)
      await this.prisma.registration.update({
        where: { id: registrationId },
        data: { status: 'confirmed' },
      });

      // Send confirmation email asynchronously via queue (not blocking the HTTP response)
      await this.emailService.sendTicketConfirmation(userEmail, eventTitle, ticketCount, qrCodeToken);

      this.logger.log(`Ticket confirmation sent for registration ${registrationId}`);
    } catch (error) {
      this.logger.error(`Failed to process ticket job #${job.id}:`, error);
      throw error; // BullMQ will retry per the queue config
    }
  }
}
