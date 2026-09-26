import { Injectable, NotFoundException, BadRequestException, InternalServerErrorException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { EmailService } from "../email/email.service";
import * as crypto from "crypto";
import Razorpay from "razorpay";

@Injectable()
export class RegistrationsService {
  private razorpay: any;

  constructor(private prisma: PrismaService, private emailService: EmailService) {}
  getRazorpay() {
    if (this.razorpay) return this.razorpay;
    if (process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET) {
      this.razorpay = new Razorpay({
        key_id: process.env.RAZORPAY_KEY_ID,
        key_secret: process.env.RAZORPAY_KEY_SECRET,
      });
      return this.razorpay;
    }
    throw new InternalServerErrorException("Razorpay is not configured");
  }

  async createRazorpayOrder(amount: number, currency: string, eventId: string, ticketTierId: string, userId: string) {
    const rzp = this.getRazorpay();

    
    const options = {
      amount: Math.round(amount * 100), // convert to paise / smallest unit
      currency,
      receipt: `rcpt_${Date.now()}`,
      notes: {
        eventId,
        ticketTierId,
        userId
      }
    };
    
    try {
      const order = await rzp.orders.create(options);
      return order;
    } catch (err: any) {
      console.error(err);
      throw new InternalServerErrorException("Failed to create Razorpay order");
    }
  }

  async handleRazorpayWebhook(signature: string, body: any) {
    if (!process.env.RAZORPAY_WEBHOOK_SECRET) {
      console.error("RAZORPAY_WEBHOOK_SECRET is missing");
      throw new InternalServerErrorException("Webhook secret not configured");
    }

    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_WEBHOOK_SECRET)
      .update(JSON.stringify(body))
      .digest("hex");

    if (expectedSignature !== signature) {
      throw new BadRequestException("Invalid webhook signature");
    }

    if (body.event === "payment.captured") {
      const paymentEntity = body.payload.payment.entity;
      const orderId = paymentEntity.order_id;
      const notes = paymentEntity.notes;

      if (!notes || !notes.eventId || !notes.ticketTierId || !notes.userId) {
        return { status: "ignored", reason: "missing notes" };
      }

      // Check if registration already exists (e.g. from frontend verifyPaymentAndRegister)
      // Since we don't store orderId on the registration directly right now, we check by user + event + tier.
      // But actually, verifyPaymentAndRegister creates the Payment and Registration. Let's see if we can find it.
      // To be safe, we'll try to find a payment with this providerPaymentId. Wait, currently verifyPaymentAndRegister doesn't store providerPaymentId = orderId. Let's update that next.
      const existingPayment = await this.prisma.payment.findFirst({
        where: { providerPaymentId: orderId }
      });

      if (existingPayment) {
        return { status: "already_processed" };
      }

      // Create Registration via webhook
      const reg = await this.prisma.registration.create({
        data: {
          eventId: notes.eventId,
          ticketTierId: notes.ticketTierId,
          userId: notes.userId,
          status: "confirmed"
        },
      });

      await this.prisma.payment.create({
        data: {
          registrationId: reg.id,
          amount: paymentEntity.amount / 100, // convert back from paise
          currency: paymentEntity.currency,
          status: "completed",
          providerPaymentId: orderId
        },
      });

      await this.prisma.ticketTier.update({
        where: { id: notes.ticketTierId },
        data: { quantitySold: { increment: 1 } },
      });

      return { status: "success" };
    }

    return { status: "ignored" };
  }

  async verifyPaymentAndRegister(userId: string, dto: { eventId: string; ticketTierId: string; razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string; amount: number; currency: string }) {
    // Check if webhook already processed it
    const existingPayment = await this.prisma.payment.findFirst({
      where: { providerPaymentId: dto.razorpay_order_id }
    });

    if (existingPayment) {
      return this.prisma.registration.findUnique({
        where: { id: existingPayment.registrationId },
        include: { event: true, ticketTier: true, payment: true },
      });
    }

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
        status: "confirmed"
      },
    });

    await this.prisma.payment.create({
      data: {
        registrationId: reg.id,
        amount: dto.amount,
        currency: dto.currency,
        status: "completed",
        providerPaymentId: dto.razorpay_order_id,
      },
    });

    await this.prisma.ticketTier.update({
      where: { id: dto.ticketTierId },
      data: { quantitySold: { increment: 1 } },
    });

    const fullReg = await this.prisma.registration.findUnique({
      where: { id: reg.id },
      include: { event: true, ticketTier: true, payment: true, user: true },
    });
    
    if (fullReg && fullReg.user) {
      this.emailService.sendTicketConfirmation(fullReg.user.email, fullReg.event.title, 1, fullReg.qrCodeToken).catch(() => {});
    }

    return fullReg;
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

    const fullReg = await this.prisma.registration.findUnique({
      where: { id: reg.id },
      include: { event: true, ticketTier: true, payment: true, user: true },
    });
    
    if (fullReg && fullReg.user) {
      this.emailService.sendTicketConfirmation(fullReg.user.email, fullReg.event.title, 1, fullReg.qrCodeToken).catch(() => {});
    }

    return fullReg;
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

  async checkIn(qrCodeToken: string, eventId: string) {
    const reg = await this.prisma.registration.findUnique({ where: { qrCodeToken } });
    if (!reg) throw new NotFoundException("Invalid ticket");
    if (reg.eventId !== eventId) throw new BadRequestException("Ticket is not for this event");
    if (reg.checkedInAt) throw new BadRequestException("Ticket already checked in");

    return this.prisma.registration.update({
      where: { id: reg.id },
      data: { checkedInAt: new Date() },
      include: { user: { select: { name: true, email: true } }, ticketTier: { select: { name: true } } }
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
