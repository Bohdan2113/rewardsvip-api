import { ConfigService, PrismaService } from '@app/common';
import { NotificationType } from '@app/common/prisma/.generated/enums';
import { PrismaTransaction } from '@app/common/prisma/prisma.types';
import { Injectable } from '@nestjs/common';
import { Prisma } from '../../../../libs/common/src/prisma/.generated/client';
import { NotificationsCommonService } from '../../../notifications/services/notifications.common.service';

@Injectable()
export class CasinosNotificationsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
    private readonly notificationService: NotificationsCommonService,
  ) {}

  private getAppUrl() {
    return new URL('/profile/settings', this.config.get('APP_FE_ORIGIN')).toString();
  }

  public async sendReferralRequestApprovedNotification(
    referral: Pick<Prisma.SubscriptionReferralModel, 'id'>,
    tx: PrismaTransaction = this.prisma.$,
  ): Promise<void> {
    const record = await tx.subscriptionReferral.findUniqueOrThrow({
      where: { id: referral.id },
      select: {
        id: true,
        subscription: { select: { subscriberId: true, subscribedTo: { select: { id: true, username: true } } } },
      },
    });

    await this.notificationService.sendStandardNotification(
      NotificationType.CREATOR_REF_CANDIDATE_ACCEPTED,
      { creatorId: record.subscription.subscribedTo.id },
      {
        creatorUsername: record.subscription.subscribedTo.username,
        url: this.getAppUrl(),
      },
      [record.subscription.subscriberId],
      tx,
    );
  }
}
