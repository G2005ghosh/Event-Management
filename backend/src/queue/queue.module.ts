import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TicketProcessor, TICKET_QUEUE } from './ticket.processor';
import { PrismaModule } from '../prisma/prisma.module';
import { EmailModule } from '../email/email.module';

@Module({
  imports: [
    BullModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        connection: {
          host: configService.get('REDIS_HOST', 'localhost'),
          port: configService.get<number>('REDIS_PORT', 6379),
          password: configService.get('REDIS_PASSWORD', undefined),
          // If Redis is not available, silently degrade (no crash)
          lazyConnect: true,
          retryStrategy: (times: number) => {
            if (times > 3) {
              return null; // stop retrying after 3 attempts
            }
            return Math.min(times * 500, 2000);
          },
        },
        defaultJobOptions: {
          attempts: 3,
          backoff: { type: 'exponential', delay: 1000 },
          removeOnComplete: 100,  // keep last 100 completed jobs
          removeOnFail: 200,      // keep last 200 failed jobs
        },
      }),
      inject: [ConfigService],
    }),
    BullModule.registerQueue({
      name: TICKET_QUEUE,
    }),
    PrismaModule,
    EmailModule,
  ],
  providers: [TicketProcessor],
  exports: [BullModule],
})
export class QueueModule {}
