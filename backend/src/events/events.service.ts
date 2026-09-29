import { Injectable, NotFoundException, ForbiddenException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

async function processBannerUrl(bannerUrl?: string): Promise<string | undefined> {
  if (bannerUrl && bannerUrl.startsWith("data:image")) {
    try {
      const res = await cloudinary.uploader.upload(bannerUrl, { folder: "event_banners" });
      return res.secure_url;
    } catch (e) {
      console.error("Cloudinary upload failed", e);
      return bannerUrl;
    }
  }
  return bannerUrl;
}

@Injectable()
export class EventsService {
  constructor(private prisma: PrismaService) {}

  getUploadSignature() {
    const timestamp = Math.round(new Date().getTime() / 1000);
    const signature = cloudinary.utils.api_sign_request(
      { timestamp, folder: "event_banners" },
      process.env.CLOUDINARY_API_SECRET!
    );
    return {
      timestamp,
      signature,
      cloudName: process.env.CLOUDINARY_CLOUD_NAME,
      apiKey: process.env.CLOUDINARY_API_KEY,
    };
  }

  async findAll(query: { category?: string; status?: string; search?: string; location?: string; date?: string }) {
    const where: any = {};
    if (query.status) where.status = query.status;
    else where.status = "published";
    if (query.category) where.category = query.category;
    if (query.search) {
      where.OR = [
        { title: { contains: query.search, mode: "insensitive" } },
        { description: { contains: query.search, mode: "insensitive" } },
      ];
    }
    if (query.location) {
      where.OR = [
        ...(where.OR || []),
        { city: { contains: query.location, mode: "insensitive" } },
        { country: { contains: query.location, mode: "insensitive" } },
        { address: { contains: query.location, mode: "insensitive" } },
      ];
    }
    
    if (query.date) {
      const today = new Date();
      if (query.date === 'today') {
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);
        where.startDate = { gte: today, lt: tomorrow };
      } else if (query.date === 'week') {
        const nextWeek = new Date(today);
        nextWeek.setDate(nextWeek.getDate() + 7);
        where.startDate = { gte: today, lt: nextWeek };
      } else if (query.date === 'month') {
        const nextMonth = new Date(today);
        nextMonth.setMonth(nextMonth.getMonth() + 1);
        where.startDate = { gte: today, lt: nextMonth };
      }
    }

    return this.prisma.event.findMany({
      where,
      include: { ticketTiers: true, organizer: { include: { user: { select: { name: true } } } } },
      orderBy: { startDate: "asc" },
    });
  }

  async findOne(id: string) {
    const event = await this.prisma.event.findUnique({
      where: { id },
      include: {
        ticketTiers: true,
        speakers: true,
        sessions: { include: { speaker: true } },
        sponsors: true,
        organizer: { include: { user: { select: { name: true, email: true } } } },
      },
    });
    if (!event) throw new NotFoundException("Event not found");
    return event;
  }

  async findBySlug(slug: string) {
    const event = await this.prisma.event.findUnique({
      where: { slug },
      include: {
        ticketTiers: true,
        speakers: true,
        sessions: { include: { speaker: true } },
        sponsors: true,
        organizer: { include: { user: { select: { name: true } } } },
      },
    });
    if (!event) throw new NotFoundException("Event not found");
    return event;
  }

  async create(userId: string, data: any) {
    let organizer = await this.prisma.organizerProfile.findUnique({ where: { userId } });
    if (!organizer) {
      const user = await this.prisma.user.findUnique({ where: { id: userId } });
      if (user?.role === "admin") {
        organizer = await this.prisma.organizerProfile.create({
          data: {
            userId,
            companyName: "Gatherly Administration",
            verified: true,
            status: "approved",
          },
        });
      } else {
        throw new ForbiddenException("Only organizers can create events");
      }
    }
    const slug = data.title.toLowerCase().replace(/[^a-z0-9]+/g, "-") + "-" + Date.now();
    
    if (data.bannerUrl) {
      data.bannerUrl = await processBannerUrl(data.bannerUrl);
    }
    
    const { ticketTiers, ...eventData } = data;
    const event = await this.prisma.event.create({
      data: {
        ...eventData,
        slug,
        organizerId: organizer.id,
        ticketTiers: ticketTiers ? { create: ticketTiers } : undefined,
      },
      include: { ticketTiers: true },
    });
    return event;
  }

  async getAttendees(id: string) {
    return this.prisma.registration.findMany({ where: { eventId: id }, include: { user: { select: { name: true, email: true } }, ticketTier: true }, orderBy: { createdAt: 'desc' } });
  }

  async update(id: string, userId: string, data: any) {
    const event = await this.prisma.event.findUnique({ where: { id }, include: { organizer: true } });
    if (!event) throw new NotFoundException("Event not found");
    if (event.organizer.userId !== userId) throw new ForbiddenException();
    
    if (data.bannerUrl) {
      data.bannerUrl = await processBannerUrl(data.bannerUrl);
    }
    
    return this.prisma.event.update({ where: { id }, data, include: { ticketTiers: true } });
  }

  async remove(id: string, userId: string) {
    const event = await this.prisma.event.findUnique({ where: { id }, include: { organizer: true } });
    if (!event) throw new NotFoundException("Event not found");
    if (event.organizer.userId !== userId) throw new ForbiddenException();
    await this.prisma.event.delete({ where: { id } });
    return { success: true };
  }

  async getOrganizerStats(userId: string) {
    const organizer = await this.prisma.organizerProfile.findUnique({ where: { userId } });
    if (!organizer) return { events: [], totalRevenue: 0, totalAttendees: 0 };

    const events = await this.prisma.event.findMany({
      where: { organizerId: organizer.id },
      include: {
        ticketTiers: true,
        registrations: { include: { payment: true } },
        _count: { select: { registrations: true } },
      },
    });

    const totalAttendees = events.reduce((sum: number, e: any) => sum + e._count.registrations, 0);
    const totalRevenue = events.reduce((sum: number, e: any) => {
      return sum + e.registrations.reduce((s: number, r: any) => s + (r.payment?.amount || 0), 0);
    }, 0);

    return { events, totalAttendees, totalRevenue };
  }
}


