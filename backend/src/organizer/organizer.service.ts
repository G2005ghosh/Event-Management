import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class OrganizerService {
  constructor(private prisma: PrismaService) {}

  private async getOrgId(userId: string) {
    let profile = await this.prisma.organizerProfile.findUnique({ where: { userId } });
    if (!profile) {
      // Auto-create for backward compatibility if user is an organizer but has no profile
      const user = await this.prisma.user.findUnique({ where: { id: userId } });
      if (user && (user.role === 'organizer' || user.role === 'admin')) {
        profile = await this.prisma.organizerProfile.create({
          data: {
            userId: user.id,
            companyName: user.name || 'Organizer Company',
          }
        });
      } else {
        throw new NotFoundException('Organizer profile not found');
      }
    }
    return profile.id;
  }

  async getKyc(userId: string) {
    const profile = await this.prisma.organizerProfile.findUnique({ where: { userId } });
    if (!profile) throw new NotFoundException('Profile not found');
    return {
      companyName: profile.companyName,
      businessPan: profile.businessPan,
      gstNumber: profile.gstNumber,
      kycStatus: profile.kycStatus,
      kycDocuments: profile.kycDocuments
    };
  }

  async updateKyc(userId: string, data: any) {
    const profile = await this.prisma.organizerProfile.findUnique({ where: { userId } });
    if (!profile) throw new NotFoundException('Profile not found');
    return this.prisma.organizerProfile.update({
      where: { id: profile.id },
      data: {
        companyName: data.companyName || profile.companyName,
        businessPan: data.businessPan,
        gstNumber: data.gstNumber,
        kycDocuments: data.kycDocuments,
        kycStatus: data.kycStatus || 'PENDING' // Auto-set to pending for admin review
      }
    });
  }

  async getEvents(userId: string) {
    const events = await this.prisma.event.findMany({ where: { organizerId: await this.getOrgId(userId) } });
    return { events };
  }

  async getStalls(userId: string) {
    // In a real multi-tenant app, we'd filter stalls by events owned by await this.getOrgId(userId)
    // For now, we return all stalls belonging to the organizer's events
    const events = await this.prisma.event.findMany({
      where: { organizerId: await this.getOrgId(userId) },
      select: { id: true }
    });
    const eventIds = events.map(e => e.id);

    const stalls = await this.prisma.stall.findMany({
      where: { eventId: { in: eventIds } },
      orderBy: { stallNumber: 'asc' }
    });

    return { stalls };
  }

  async generateSponsorPortalLink(userId: string, sponsorId: string) {
    const sponsor = await this.prisma.sponsor.findUnique({ where: { id: sponsorId }, include: { event: true } });
    if (!sponsor || sponsor.event.organizerId !== await this.getOrgId(userId)) throw new NotFoundException('Sponsor not found');
    const portalToken = require('crypto').randomBytes(16).toString('hex');
    return this.prisma.sponsor.update({ where: { id: sponsorId }, data: { portalToken } });
  }

  async getSponsors(userId: string) {
    const events = await this.prisma.event.findMany({
      where: { organizerId: await this.getOrgId(userId) },
      select: { id: true }
    });
    const eventIds = events.map(e => e.id);

    const sponsors = await this.prisma.sponsor.findMany({
      where: { eventId: { in: eventIds } },
      include: { deliverables: true },
      orderBy: { createdAt: 'desc' }
    });

    // Map to frontend format
    const mappedSponsors = sponsors.map(s => {
      const deliverablesTotal = s.deliverables.length;
      const deliverablesCompleted = s.deliverables.filter(d => d.status === 'COMPLETED').length;
      return {
        ...s,
        deliverablesTotal,
        deliverablesCompleted
      };
    });

    return { sponsors: mappedSponsors };
  }

  async generateVendorPortalLink(userId: string, vendorId: string) {
    const vendor = await this.prisma.vendor.findUnique({ where: { id: vendorId }, include: { event: true } });
    if (!vendor || vendor.event.organizerId !== await this.getOrgId(userId)) throw new NotFoundException('Vendor not found');
    const portalToken = require('crypto').randomBytes(16).toString('hex');
    return this.prisma.vendor.update({ where: { id: vendorId }, data: { portalToken } });
  }

  async getVendors(userId: string) {
    const events = await this.prisma.event.findMany({ where: { organizerId: await this.getOrgId(userId) }, select: { id: true } });
    const eventIds = events.map(e => e.id);
    const vendors = await this.prisma.vendor.findMany({ where: { eventId: { in: eventIds } } });
    return { vendors };
  }

  async getStaff(userId: string) {
    const events = await this.prisma.event.findMany({ where: { organizerId: await this.getOrgId(userId) }, select: { id: true } });
    const eventIds = events.map(e => e.id);
    const staff = await this.prisma.staff.findMany({ where: { eventId: { in: eventIds } } });
    return { staff };
  }

  private async getDefaultEventId(userId: string) {
    const event = await this.prisma.event.findFirst({ where: { organizerId: await this.getOrgId(userId) } });
    if (!event) throw new NotFoundException('No events found for this organizer');
    return event.id;
  }

  async createStall(userId: string, data: any) {
    const eventId = data.eventId || await this.getDefaultEventId(userId);
    return this.prisma.stall.create({ data: { ...data, eventId } });
  }

  async updateStall(userId: string, stallId: string, data: any) {
    const stall = await this.prisma.stall.findUnique({ where: { id: stallId }, include: { event: true } });
    if (!stall || stall.event.organizerId !== await this.getOrgId(userId)) throw new NotFoundException('Stall not found');
    
    // Remove id, eventId from data if they exist so we don't accidentally update them
    const { id, eventId, event, ...updateData } = data;
    return this.prisma.stall.update({ where: { id: stallId }, data: updateData });
  }

  async updateStallPositions(userId: string, positions: { id: string, x: number, y: number }[]) {
    const updates = positions.map(pos => 
      this.prisma.stall.update({
        where: { id: pos.id },
        data: { x: pos.x, y: pos.y }
      })
    );
    await this.prisma.$transaction(updates);
    return { success: true };
  }

  async createSponsor(userId: string, data: any) {
    const eventId = data.eventId || await this.getDefaultEventId(userId);
    return this.prisma.sponsor.create({ data: { ...data, eventId } });
  }

  async createVendor(userId: string, data: any) {
    const eventId = data.eventId || await this.getDefaultEventId(userId);
    return this.prisma.vendor.create({ data: { ...data, eventId } });
  }

  async updateVendor(userId: string, vendorId: string, data: any) {
    return this.prisma.vendor.update({ where: { id: vendorId }, data });
  }

  async updateSponsor(userId: string, sponsorId: string, data: any) {
    return this.prisma.sponsor.update({ where: { id: sponsorId }, data });
  }

  async createStaff(userId: string, data: any) {
    const eventId = data.eventId || await this.getDefaultEventId(userId);
    return this.prisma.staff.create({ data: { ...data, eventId } });
  }

  async createTask(userId: string, staffId: string, data: any) {
    // Verify staff belongs to an event owned by organizer
    const staff = await this.prisma.staff.findUnique({ where: { id: staffId }, include: { event: true } });
    if (!staff || staff.event.organizerId !== await this.getOrgId(userId)) throw new NotFoundException('Staff not found');
    return this.prisma.task.create({ data: { ...data, staffId } });
  }

  async updateStaffPermissions(userId: string, staffId: string, permissions: string[]) {
    const staff = await this.prisma.staff.findUnique({ where: { id: staffId }, include: { event: true } });
    if (!staff || staff.event.organizerId !== await this.getOrgId(userId)) throw new NotFoundException('Staff not found');
    return this.prisma.staff.update({ where: { id: staffId }, data: { permissions } });
  }

  async getSubscriptionPlans() {
    return this.prisma.subscriptionPlan.findMany({ where: { isActive: true }, orderBy: { price: 'asc' } });
  }

  async getCurrentSubscription(userId: string) {
    let sub = await this.prisma.organizerSubscription.findUnique({
      where: { organizerId: await this.getOrgId(userId) },
      include: { plan: true }
    });

    if (!sub) {
      // Assign Free plan by default
      const freePlan = await this.prisma.subscriptionPlan.findUnique({ where: { name: 'Free' } });
      if (freePlan) {
        sub = await this.prisma.organizerSubscription.create({
          data: { organizerId: await this.getOrgId(userId), planId: freePlan.id, status: 'ACTIVE' },
          include: { plan: true }
        });
      }
    }
    return sub;
  }

  async createSubscriptionOrder(userId: string, planId: string) {
    const plan = await this.prisma.subscriptionPlan.findUnique({ where: { id: planId } });
    if (!plan) throw new NotFoundException('Plan not found');

    // MOCK: In a real app, you would call Razorpay:
    // const order = await razorpay.orders.create({ amount: plan.price * 100, currency: "INR" });
    const mockOrderId = "order_" + Math.random().toString(36).substr(2, 9);

    return {
      orderId: mockOrderId,
      amount: plan.price,
      currency: plan.currency,
      planName: plan.name
    };
  }

  async verifySubscription(userId: string, payload: any) {
    // MOCK: Verify Razorpay signature
    // crypto.createHmac('sha256', secret).update(orderId + "|" + paymentId).digest('hex')
    
    // Upgrade the user in DB
    const plan = await this.prisma.subscriptionPlan.findUnique({ where: { name: payload.planName } });
    if (plan) {
      await this.prisma.organizerSubscription.upsert({
        where: { organizerId: await this.getOrgId(userId) },
        update: { planId: plan.id, status: 'ACTIVE', razorpayOrderId: payload.razorpayPaymentId },
        create: { organizerId: await this.getOrgId(userId), planId: plan.id, status: 'ACTIVE', razorpayOrderId: payload.razorpayPaymentId }
      });
    }
    return { success: true };
  }

  async verifyCheckIn(userId: string, payload: { qrCodeToken: string; eventId: string }) {
    const registration = await this.prisma.registration.findUnique({
      where: { qrCodeToken: payload.qrCodeToken },
      include: { user: true, ticketTier: true, event: true }
    });

    if (!registration) {
      throw new NotFoundException('Invalid ticket token.');
    }

    if (registration.eventId !== payload.eventId || registration.event.organizerId !== await this.getOrgId(userId)) {
      throw new NotFoundException('Ticket does not belong to this event or organizer.');
    }

    if (registration.checkedInAt) {
      throw new NotFoundException('Ticket has already been used.');
    }

    const updated = await this.prisma.registration.update({
      where: { id: registration.id },
      data: { checkedInAt: new Date() },
      include: { user: true, ticketTier: true }
    });

    return updated;
  }
}



