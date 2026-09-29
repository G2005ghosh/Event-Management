import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class BillingService {
  private readonly logger = new Logger(BillingService.name);

  constructor(private prisma: PrismaService) {}

  @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT)
  async handleSubscriptionDowngrades() {
    this.logger.log('Running daily subscription downgrade check...');
    
    // Find subscriptions that are PAST_DUE or CANCELLED
    const expiredSubscriptions = await this.prisma.organizerSubscription.findMany({
      where: {
        status: { in: ['PAST_DUE', 'CANCELLED'] }
      }
    });

    for (const sub of expiredSubscriptions) {
      this.logger.log(`Downgrading premium features for organizer ${sub.organizerId}`);
      
      // In a real application, you'd lock features here, such as custom domains
      // Since OrganizerProfile doesn't have customDomain in schema, we update verification status or similar
      await this.prisma.organizerProfile.update({
        where: { id: sub.organizerId },
        data: {
          verified: false // example of revoking a premium feature
        }
      });
    }

    this.logger.log('Downgrade check completed.');
  }
}
