import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class TasksService {
  constructor(private prisma: PrismaService) {}

  findAll(eventId: string) {
    return this.prisma.task.findMany({ where: { eventId }, include: { assignee: true, checklists: true } });
  }
  create(eventId: string, data: any) {
    return this.prisma.task.create({ data: { ...data, eventId } });
  }
  update(id: string, data: any) {
    return this.prisma.task.update({ where: { id }, data });
  }
  remove(id: string) {
    return this.prisma.task.delete({ where: { id } });
  }
}
