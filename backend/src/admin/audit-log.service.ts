import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class AuditLogService {
  constructor(private prisma: PrismaService) {}

  async log(adminId: string, action: string, targetId?: string, details?: string) {
    return this.prisma.adminAuditLog.create({
      data: { adminId, action, targetId: targetId ?? null, details: details ?? null },
    });
  }

  async getAll(limit = 50) {
    return this.prisma.adminAuditLog.findMany({
      orderBy: { createdAt: "desc" },
      take: limit,
      include: {
        admin: { select: { id: true, name: true, email: true } },
      },
    });
  }
}