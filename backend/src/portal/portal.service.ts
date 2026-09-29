import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import * as crypto from 'crypto';

@Injectable()
export class PortalService {
  constructor(private prisma: PrismaService) {}

  async getVendorByToken(token: string) {
    const vendor = await this.prisma.vendor.findUnique({
      where: { portalToken: token },
      include: { event: { select: { title: true, startDate: true, venueName: true } } }
    });
    if (!vendor) throw new NotFoundException("Invalid vendor portal token");
    return vendor;
  }

  async updateVendorByToken(token: string, data: any) {
    const vendor = await this.getVendorByToken(token);
    return this.prisma.vendor.update({
      where: { id: vendor.id },
      data: {
        notes: data.notes ?? vendor.notes,
      }
    });
  }

  async getSponsorByToken(token: string) {
    const sponsor = await this.prisma.sponsor.findUnique({
      where: { portalToken: token },
      include: { event: { select: { title: true, startDate: true, venueName: true } } }
    });
    if (!sponsor) throw new NotFoundException("Invalid sponsor portal token");
    return sponsor;
  }

  async updateSponsorByToken(token: string, data: any) {
    const sponsor = await this.getSponsorByToken(token);
    return this.prisma.sponsor.update({
      where: { id: sponsor.id },
      data: {
        logoUrl: data.logoUrl ?? sponsor.logoUrl,
        websiteUrl: data.websiteUrl ?? sponsor.websiteUrl,
      }
    });
  }
}
