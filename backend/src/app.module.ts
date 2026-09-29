import { NotificationsModule } from './notifications/notifications.module';
import { Module } from "@nestjs/common";
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import { ThrottlerModule, ThrottlerGuard } from "@nestjs/throttler";
import { APP_GUARD } from "@nestjs/core";
import { PrismaModule } from "./prisma/prisma.module";
import { AuthModule } from "./auth/auth.module";
import { EventsModule } from "./events/events.module";
import { RegistrationsModule } from "./registrations/registrations.module";
import { AdminModule } from "./admin/admin.module";
import { EmailModule } from "./email/email.module";
import { OrganizerModule } from "./organizer/organizer.module";
import { PortalModule } from './portal/portal.module';
import { PaymentsModule } from './payments/payments.module';
import { StaffModule } from './staff/staff.module';
import { TasksModule } from './tasks/tasks.module';
import { CrmModule } from './crm/crm.module';
import { RazorpayWebhookController } from './webhooks/razorpay.controller';
import { QueueModule } from './queue/queue.module';

@Module({
  imports: [
    ScheduleModule.forRoot(),
    NotificationsModule,
    ConfigModule.forRoot({ isGlobal: true }),
    // Rate Limiting: 60 requests per 60 seconds (1 min) by default
    ThrottlerModule.forRootAsync({
      imports: [
    ScheduleModule.forRoot(),ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => [{
        ttl: 60000,
        limit: 60,
      }],
    }),
    QueueModule,
    PrismaModule,
    AuthModule,
    EventsModule,
    RegistrationsModule,
    AdminModule,
    EmailModule,
    OrganizerModule,
    PortalModule, PaymentsModule, StaffModule, TasksModule, CrmModule
  ],
  controllers: [RazorpayWebhookController],
  providers: [
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {}







