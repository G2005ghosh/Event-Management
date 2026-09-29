import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  Logger,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { PrismaService } from '../../prisma/prisma.service';

/**
 * AuditInterceptor — automatically captures every mutating request (POST/PUT/PATCH/DELETE)
 * and writes a row to admin_audit_logs.
 *
 * Applied globally via main.ts: app.useGlobalInterceptors(new AuditInterceptor(prisma))
 */
@Injectable()
export class AuditInterceptor implements NestInterceptor {
  private readonly logger = new Logger(AuditInterceptor.name);

  constructor(private readonly prisma: PrismaService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const req = context.switchToHttp().getRequest();
    const method: string = req.method?.toUpperCase();

    // Only audit mutating methods
    if (!['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) {
      return next.handle();
    }

    const user = req.user;
    const path: string = req.url;
    const startedAt = Date.now();

    return next.handle().pipe(
      tap({
        next: async () => {
          // Fire-and-forget — do NOT await (never block the response)
          this.writeLog(user, method, path, startedAt, 'success').catch((err) =>
            this.logger.warn(`AuditInterceptor write failed: ${err?.message}`),
          );
        },
        error: async (err) => {
          this.writeLog(user, method, path, startedAt, `error:${err?.message ?? 'unknown'}`).catch(
            () => {},
          );
        },
      }),
    );
  }

  private async writeLog(
    user: any,
    method: string,
    path: string,
    startedAt: number,
    outcome: string,
  ) {
    // Only log if we have a valid admin/user record
    const adminId: string | undefined = user?.id;
    if (!adminId) return;

    // Verify user exists in DB before writing foreign-key reference
    const dbUser = await this.prisma.user.findUnique({ where: { id: adminId } }).catch(() => null);
    if (!dbUser) return;

    const durationMs = Date.now() - startedAt;
    const action = `${method} ${path} [${outcome}] +${durationMs}ms`;

    await this.prisma.adminAuditLog.create({
      data: {
        adminId,
        action,
        details: JSON.stringify({ method, path, outcome, durationMs }),
      },
    });
  }
}
