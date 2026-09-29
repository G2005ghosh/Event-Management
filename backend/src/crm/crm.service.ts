import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class CrmService {
  constructor(private prisma: PrismaService) {}

  getLeads(eventId: string) {
    return this.prisma.sponsorLead.findMany({ where: { eventId } });
  }
  createLead(eventId: string, data: any) {
    return this.prisma.sponsorLead.create({ data: { ...data, eventId } });
  }
  updateLead(id: string, data: any) {
    return this.prisma.sponsorLead.update({ where: { id }, data });
  }
  
  getDeliverables(eventId: string) {
    // Deliverables belong to a sponsor which belongs to eventId
    return this.prisma.sponsorDeliverable.findMany({ 
      where: { sponsor: { eventId } },
      include: { sponsor: true }
    });
  }
  createDeliverable(data: any) {
    return this.prisma.sponsorDeliverable.create({ data });
  }
  updateDeliverable(id: string, data: any) {
    return this.prisma.sponsorDeliverable.update({ where: { id }, data });
  }
}
