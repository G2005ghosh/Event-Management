import { Controller, Post, Body, Headers, BadRequestException, Logger } from '@nestjs/common';
import * as crypto from 'crypto';
import { PrismaService } from '../prisma/prisma.service';

@Controller('webhooks/razorpay')
export class RazorpayWebhookController {
  private readonly logger = new Logger(RazorpayWebhookController.name);

  constructor(private prisma: PrismaService) {}

  @Post()
  async handleWebhook(@Headers('x-razorpay-signature') signature: string, @Body() body: any) {
    if (!process.env.RAZORPAY_WEBHOOK_SECRET) {
      this.logger.warn("RAZORPAY_WEBHOOK_SECRET is missing");
      return { status: "ignored" };
    }

    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_WEBHOOK_SECRET)
      .update(JSON.stringify(body))
      .digest("hex");

    if (expectedSignature !== signature) {
      throw new BadRequestException("Invalid webhook signature");
    }

    const event = body.event;
    this.logger.log(`Received Razorpay webhook: ${event}`);

    try {
      if (event === "subscription.charged") {
        const subId = body.payload.subscription.entity.id;
        await this.prisma.organizerSubscription.updateMany({
          where: { razorpaySubId: subId },
          data: { status: "ACTIVE" }
        });
      } else if (event === "subscription.halted" || event === "subscription.cancelled") {
        const subId = body.payload.subscription.entity.id;
        await this.prisma.organizerSubscription.updateMany({
          where: { razorpaySubId: subId },
          data: { status: "PAST_DUE" }
        });
      }
    } catch (err: any) {
      this.logger.error(`Failed to process webhook ${event}: ${err.message}`);
    }

    return { status: "success" };
  }
}
