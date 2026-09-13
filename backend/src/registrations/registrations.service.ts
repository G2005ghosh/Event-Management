import { Injectable, NotFoundException, BadRequestException, InternalServerErrorException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import * as crypto from "crypto";
import * as Razorpay from "razorpay";

@Injectable()
export class RegistrationsService {
  private razorpay: any;

  constructor(private prisma: PrismaService) {
    if (process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET) {
      this.razorpay = new Razorpay({
        key_id: process.env.RAZORPAY_KEY_ID,
        key_secret: process.env.RAZORPAY_KEY_SECRET,
      });
    }
  }

  async createRazorpayOrder(amount: number, currency: string) {
    if (!this.razorpay) throw new InternalServerErrorException("Razorpay is not configured");
    
    const options = {
      amount: Math.round(amount * 100), // convert to paise / smallest unit
      currency,
      receipt: `rcpt_${Date.now()}`,
    };
    
    try {
      const order = await this.razorpay.orders.create(options);
      return order;
    } catch (err: any) {
      console.error(err);
      throw new InternalServerErrorException("Failed to create Razorpay order");
    }
  }

  async verifyPaymentAndRegister(userId: string, dto: { eventId: string; ticketTierId: string; razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string; amount: number; currency: string }) {
    const tier = await this.prisma.ticketTier.findUnique({ where: { id: dto.ticketTierId } });
    if (!tier) throw new NotFoundException("Ticket tier not found");
    if (tier.quantitySold >= tier.quantityTotal) throw new BadRequestException("Tickets sold out");

    // Verify signature
    const text = dto.razorpay_order_id + "|" + dto.razorpay_payment_id;
    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET || "")
      .update(text)
      .digest("hex");
      
    if (expectedSignature !== dto.razorpay_signature) {
      throw new BadRequestException("Invalid payment signature");
    }

    const reg = await this.prisma.registration.create({
      data: {
        eventId: dto.eventId,
        ticketTierId: dto.ticketTierId,
        userId,
      },
    });

    await this.prisma.payment.create({
      data: {
        registrationId: reg.id,
        amount: dto.amount,
        currency: dto.currency,
        status: "completed",
      },
    });

    await this.prisma.ticketTier.update({
      where: { id: dto.ticketTierId },
      data: { quantitySold: { increment: 1 } },
    });

    return this.prisma.registration.findUnique({
      where: { id: reg.id },
      include: { event: true, ticketTier: true, payment: true },
    });
  }

  async register(userId: string, dto: { eventId: string; ticketTierId: string }) {
    // Fallback for free tickets or 100% discount
    const tier = await this.prisma.ticketTier.findUnique({ where: { id: dto.ticketTierId } });
    if (!tier) throw new NotFoundException("Ticket tier not found");
    if (tier.quantitySold >= tier.quantityTotal) throw new BadRequestException("Sold out");

    const reg = await this.prisma.registration.create({
      data: {
        eventId: dto.eventId,
        ticketTierId: dto.ticketTierId,
        userId,
      },
    });

    await this.prisma.ticketTier.update({
      where: { id: dto.ticketTierId },
      data: { quantitySold: { increment: 1 } },
    });

    return this.prisma.registration.findUnique({
      where: { id: reg.id },
      include: { event: true, ticketTier: true, payment: true },
    });
  }

  async myRegistrations(userId: string) {
    return this.prisma.registration.findMany({
      where: { userId },
      include: {
        event: { include: { ticketTiers: true } },
        ticketTier: true,
        payment: true,
      },
      orderBy: { createdAt: "desc" },
    });
  }

  async findOne(id: string) {
    const reg = await this.prisma.registration.findUnique({
      where: { id },
      include: { event: true, ticketTier: true, payment: true, user: { select: { name: true, email: true } } },
    });
    if (!reg) throw new NotFoundException("Registration not found");
    return reg;
  }

  async cancel(id: string, userId: string) {
    const reg = await this.prisma.registration.findUnique({ where: { id } });
    if (!reg || reg.userId !== userId) throw new NotFoundException("Registration not found");
    return this.prisma.registration.update({ where: { id }, data: { status: "cancelled" } });
  }
}
