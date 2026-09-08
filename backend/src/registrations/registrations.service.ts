import { Injectable, NotFoundException, BadRequestException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class RegistrationsService {
  constructor(private prisma: PrismaService) {}

  async register(userId: string, dto: { eventId: string; ticketTierId: string }) {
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

    // Simulate payment for paid tickets
    if (tier.price > 0) {
      await this.prisma.payment.create({
        data: {
          registrationId: reg.id,
          amount: tier.price,
          currency: tier.currency,
        },
      });
    }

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
