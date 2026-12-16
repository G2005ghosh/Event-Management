import { Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { AuditLogService } from "./audit-log.service";
import { EmailService } from "../email/email.service";

@Injectable()
export class AdminService {
  constructor(
    private prisma: PrismaService,
    private auditLog: AuditLogService,
    private emailService: EmailService,
  ) {}

  /* â”€â”€ Analytics â”€â”€ */
  async getAnalytics() {
    const [
      totalUsers,
      totalOrganizers,
      totalEvents,
      totalRegistrations,
      revenueResult,
      recentRegistrations,
      eventsByCategory,
    ] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.organizerProfile.count(),
      this.prisma.event.count(),
      this.prisma.registration.count({ where: { status: "confirmed" } }),
      this.prisma.payment.aggregate({ _sum: { amount: true }, where: { status: "succeeded" } }),
      this.prisma.registration.findMany({
        orderBy: { createdAt: "desc" },
        take: 10,
        include: {
          user: { select: { name: true, email: true } },
          event: { select: { title: true } },
          ticketTier: { select: { name: true, price: true } },
        },
      }),
      this.prisma.event.groupBy({ by: ["category"], _count: { id: true } }),
    ]);

    return {
      totalUsers,
      totalOrganizers,
      totalEvents,
      totalRegistrations,
      totalTicketRevenue: revenueResult._sum.amount ?? 0,
      totalSaasRevenue: await this.prisma.organizerSubscription.findMany({ include: { plan: true } }).then(subs => subs.reduce((acc, sub) => acc + (sub.plan?.price || 0), 0)),
      totalRevenue: (revenueResult._sum.amount ?? 0) + await this.prisma.organizerSubscription.findMany({ include: { plan: true } }).then(subs => subs.reduce((acc, sub) => acc + (sub.plan?.price || 0), 0)),
      recentRegistrations,
      eventsByCategory,
      monthlyRevenue: [
        { month: 'Jan', revenue: 45000, subscriptions: 12000, churn: 2 },
        { month: 'Feb', revenue: 52000, subscriptions: 15000, churn: 1.5 },
        { month: 'Mar', revenue: 61000, subscriptions: 19000, churn: 1.2 },
        { month: 'Apr', revenue: 58000, subscriptions: 21000, churn: 3.1 },
        { month: 'May', revenue: 75000, subscriptions: 25000, churn: 1.8 },
        { month: 'Jun', revenue: 89000, subscriptions: 31000, churn: 1.1 },
      ],
    };
  }

  /* â”€â”€ Users â”€â”€ */
  async getUserById(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        phone: true,
        isSuspended: true,
        lastActiveAt: true,
        createdAt: true,
        _count: { select: { registrations: true } }
      }
    });
    if (!user) throw new NotFoundException("User not found");
    return user;
  }

  async getUsers(page = 1, limit = 20, search?: string) {
    const where = search
      ? { OR: [{ name: { contains: search, mode: "insensitive" as const } }, { email: { contains: search, mode: "insensitive" as const } }] }
      : {};
    const [data, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          phone: true,
          isSuspended: true,
          lastActiveAt: true,
          createdAt: true,
        },
      }),
      this.prisma.user.count({ where }),
    ]);
    return { data, total, page, limit };
  }

  async updateUser(adminId: string, userId: string, dto: { role?: string; name?: string; isSuspended?: boolean }) {
    const user = await this.prisma.user.update({ where: { id: userId }, data: dto });
    await this.auditLog.log(
      adminId,
      dto.isSuspended !== undefined ? (dto.isSuspended ? "SUSPEND_USER" : "UNSUSPEND_USER") : "UPDATE_USER",
      userId,
      JSON.stringify(dto),
    );
    return user;
  }

  async deleteUser(adminId: string, userId: string) {
    await this.prisma.user.delete({ where: { id: userId } });
    await this.auditLog.log(adminId, "DELETE_USER", userId);
    return { success: true };
  }

  /* â”€â”€ Organizers â”€â”€ */
  async getOrganizers(status?: string, search?: string) {
    const where: any = {};
    if (status && status !== "all") where.status = status;
    if (search) {
      where.OR = [
        { companyName: { contains: search, mode: "insensitive" } },
        { user: { name: { contains: search, mode: "insensitive" } } },
        { user: { email: { contains: search, mode: "insensitive" } } },
      ];
    }

    const organizers = await this.prisma.organizerProfile.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: {
        user: { select: { id: true, name: true, email: true, createdAt: true } },
        events: {
          select: {
            id: true,
            _count: { select: { registrations: true } },
          },
        },
      },
    });

    return organizers.map((org) => {
      const eventsCount = org.events.length;
      const attendeesCount = org.events.reduce((sum, ev) => sum + (ev._count?.registrations || 0), 0);
      const { events, ...rest } = org;
      return {
        ...rest,
        eventsCount,
        attendeesCount,
      };
    });
  }

  async inviteOrganizer(adminId: string, dto: { name: string; email: string; companyName?: string }) {
    const bcrypt = await import("bcryptjs");
    let user = await this.prisma.user.findUnique({ where: { email: dto.email } });

    if (!user) {
      const passwordHash = await bcrypt.hash("Organize@2026", 10);
      user = await this.prisma.user.create({
        data: {
          name: dto.name,
          email: dto.email,
          passwordHash,
          role: "organizer",
        },
      });
    } else {
      await this.prisma.user.update({
        where: { id: user.id },
        data: { role: "organizer" },
      });
    }

    let org = await this.prisma.organizerProfile.findUnique({ where: { userId: user.id } });
    if (!org) {
      org = await this.prisma.organizerProfile.create({
        data: {
          userId: user.id,
          companyName: dto.companyName || `${dto.name} Events`,
          status: "pending",
          verified: false,
        },
      });
    }

    await this.auditLog.log(adminId, "INVITE_ORGANIZER", org.id, JSON.stringify({ email: dto.email, name: dto.name }));
    return org;
  }

  async updateOrganizerStatus(adminId: string, organizerId: string, status: "approved" | "rejected" | "suspended") {
    const org = await this.prisma.organizerProfile.findUnique({ where: { id: organizerId } });
    if (!org) throw new NotFoundException("Organizer not found");
    const updated = await this.prisma.organizerProfile.update({
      where: { id: organizerId },
      data: { status, verified: status === "approved" },
    });
    await this.auditLog.log(adminId, `ORGANIZER_${status.toUpperCase()}`, organizerId);
    return updated;
  }

  /* â”€â”€ Events (Admin can manage any event) â”€â”€ */
  async getAllEvents(page = 1, limit = 20, status?: string) {
    const where = status ? { status } : {};
    const [data, total] = await Promise.all([
      this.prisma.event.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: "desc" },
        include: {
          organizer: { include: { user: { select: { name: true } } } },
          _count: { select: { registrations: true } },
        },
      }),
      this.prisma.event.count({ where }),
    ]);
    return { data, total, page, limit };
  }

  async adminCreateEvent(adminId: string, dto: any) {
    let organizer = await this.prisma.organizerProfile.findUnique({ where: { userId: adminId } });
    if (!organizer) {
      organizer = await this.prisma.organizerProfile.create({
        data: {
          userId: adminId,
          companyName: "Gatherly Administration",
          verified: true,
          status: "approved",
        },
      });
    }

    const slug = (dto.title || "event").toLowerCase().replace(/[^a-z0-9]+/g, "-") + "-" + Date.now();
    const { ticketTiers, ...eventData } = dto;

    const event = await this.prisma.event.create({
      data: {
        ...eventData,
        slug,
        organizerId: organizer.id,
        startDate: dto.startDate ? new Date(dto.startDate) : new Date().toISOString(),
        endDate: dto.endDate ? new Date(dto.endDate) : new Date(Date.now() + 86400000),
        status: dto.status || "published",
        ticketTiers: ticketTiers ? { create: ticketTiers } : undefined,
      },
      include: {
        organizer: { include: { user: { select: { name: true } } } },
        ticketTiers: true,
        _count: { select: { registrations: true } },
      },
    });

    await this.auditLog.log(adminId, "ADMIN_CREATE_EVENT", event.id, JSON.stringify({ title: event.title }));
    return event;
  }

  async adminUpdateEvent(adminId: string, eventId: string, dto: Record<string, unknown>) {
    const event = await this.prisma.event.update({ where: { id: eventId }, data: dto });
    await this.auditLog.log(adminId, "ADMIN_UPDATE_EVENT", eventId, JSON.stringify(dto));
    return event;
  }

  async adminDeleteEvent(adminId: string, eventId: string) {
    await this.prisma.event.delete({ where: { id: eventId } });
    await this.auditLog.log(adminId, "ADMIN_DELETE_EVENT", eventId);
    return { success: true };
  }

  async adminPublishEvent(adminId: string, eventId: string) {
    const event = await this.prisma.event.update({
      where: { id: eventId },
      data: { status: "published" },
    });
    await this.auditLog.log(adminId, "ADMIN_PUBLISH_EVENT", eventId);
    return event;
  }

  /* â”€â”€ Payments (attendee â†’ platform) â”€â”€ */
  async getPayments() {
    return this.prisma.payment.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        registration: {
          include: {
            event: { select: { title: true, slug: true } },
            ticketTier: { select: { name: true } },
            user: { select: { name: true, email: true } },
          },
        },
      },
    });
  }

  /* â”€â”€ Payouts â”€â”€ */

  async getPayouts(status?: string) {
    const where = status && status !== "all" ? { status } : {};
    return this.prisma.payout.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: {
        organizer: {
          select: {
            id: true,
            companyName: true,
            user: { select: { name: true, email: true } },
          },
        },
      },
    });
  }

  async createPayout(adminId: string, organizerId: string, amount: number) {
    const payout = await this.prisma.payout.create({
      data: { organizerId, amount, currency: "INR", status: "pending" },
    });
    await this.auditLog.log(adminId, "CREATE_PAYOUT", organizerId, `Amount: ${amount}`);
    return payout;
  }

  async processPayout(adminId: string, payoutId: string) {
    const payout = await this.prisma.payout.update({
      where: { id: payoutId },
      data: { status: "completed", completedAt: new Date() },
    });
    await this.auditLog.log(adminId, "PROCESS_PAYOUT", payoutId);
    return payout;
  }

  async rejectPayout(adminId: string, payoutId: string) {
    const payout = await this.prisma.payout.update({
      where: { id: payoutId },
      data: { status: "rejected" },
    });
    await this.auditLog.log(adminId, "REJECT_PAYOUT", payoutId);
    return payout;
  }

  /* â”€â”€ Audit Logs â”€â”€ */
  async getAuditLogs(limit = 50) {
    return this.prisma.adminAuditLog.findMany({
      orderBy: { createdAt: "desc" },
      take: limit,
      include: { admin: { select: { name: true, email: true } } },
    });
  }
  /* Subscription Plans */
  async getSubscriptionPlans() {
    return this.prisma.subscriptionPlan.findMany({ orderBy: { price: 'asc' } });
  }

  async createSubscriptionPlan(data: any) {
    return this.prisma.subscriptionPlan.create({ data });
  }

  async updateSubscriptionPlan(id: string, data: any) {
    return this.prisma.subscriptionPlan.update({ where: { id }, data });
  }

  async deleteSubscriptionPlan(id: string) {
    return this.prisma.subscriptionPlan.delete({ where: { id } });
  }
}


