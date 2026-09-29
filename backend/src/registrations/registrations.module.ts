import { Module } from "@nestjs/common";
import { BullModule } from '@nestjs/bullmq';
import { RegistrationsService } from "./registrations.service";
import { RegistrationsController } from "./registrations.controller";
import { AuthModule } from '../auth/auth.module';
import { PaymentsModule } from '../payments/payments.module';
import { TICKET_QUEUE } from "../queue/ticket.processor";

@Module({
  imports: [
    PaymentsModule,
    AuthModule,
    BullModule.registerQueue({ name: TICKET_QUEUE }),
  ],
  providers: [RegistrationsService],
  controllers: [RegistrationsController],
})
export class RegistrationsModule {}
