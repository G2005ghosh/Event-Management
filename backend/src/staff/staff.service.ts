import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class StaffService {
  constructor(private prisma: PrismaService) {}

  findAll(eventId: string) {
    return this.prisma.staff.findMany({ where: { eventId }, include: { department: true, shifts: true } });
  }
  findDepartments(eventId: string) {
    return this.prisma.department.findMany({ where: { eventId } });
  }
  create(eventId: string, data: any) {
    return this.prisma.staff.create({ data: { ...data, eventId } });
  }
  update(id: string, data: any) {
    return this.prisma.staff.update({ where: { id }, data });
  }
  remove(id: string) {
    return this.prisma.staff.delete({ where: { id } });
  }
  createDepartment(eventId: string, data: any) {
    return this.prisma.department.create({ data: { ...data, eventId } });
  }
}
