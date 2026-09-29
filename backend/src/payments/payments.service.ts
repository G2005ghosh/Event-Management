import { Injectable, InternalServerErrorException, Logger, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import Razorpay from 'razorpay';

@Injectable()
export class PaymentsService {
  private razorpay: any;
  private readonly logger = new Logger(PaymentsService.name);

  constructor(private prisma: PrismaService) {}

  getRazorpay() {
    if (this.razorpay) return this.razorpay;
    if (process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET) {
      this.razorpay = new Razorpay({
        key_id: process.env.RAZORPAY_KEY_ID,
        key_secret: process.env.RAZORPAY_KEY_SECRET,
      });
      return this.razorpay;
    }
    throw new InternalServerErrorException('Razorpay credentials missing');
  }

  async createSplitOrder(amount: number, currency: string, eventId: string, ticketTierId: string, userId: string) {
    const rzp = this.getRazorpay();
    
    // Find event and organizer to see if they have a payoutAccountId
    const event = await this.prisma.event.findUnique({
      where: { id: eventId },
      include: { organizer: true }
    });

    if (!event) throw new BadRequestException("Event not found");

    const platformFeePercent = 0.05; // 5% platform fee
    const platformFee = amount * platformFeePercent;
    const organizerPayout = amount - platformFee;

    const options: any = {
      amount: Math.round(amount * 100),
      currency,
      receipt: `rcpt_${Date.now()}`,
      notes: { eventId, ticketTierId, userId }
    };

    // If Organizer has a linked Razorpay Route account, add transfers
    if (event.organizer.payoutAccountId) {
      options.transfers = [
        {
          account: event.organizer.payoutAccountId,
          amount: Math.round(organizerPayout * 100),
          currency,
          notes: {
            reason: `Payout for event ${eventId}`
          },
          on_hold: false
        }
      ];
    }

    try {
      const order = await rzp.orders.create(options);
      return order;
    } catch (err: any) {
      this.logger.error("Failed to create Razorpay split order: " + err.message);
      throw new InternalServerErrorException("Payment creation failed");
    }
  }
}
