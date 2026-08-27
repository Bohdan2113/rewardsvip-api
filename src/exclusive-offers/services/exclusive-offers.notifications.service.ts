import { ConfigService, PrismaService } from '@app/common';
import { Prisma } from '@app/common/prisma/.generated/client';
import { NotificationType } from '@app/common/prisma/.generated/enums';
import { PrismaTransaction } from '@app/common/prisma/prisma.types';
import { Injectable } from '@nestjs/common';
import { NotificationsCommonService } from '../../notifications/services/notifications.common.service';

@Injectable()
export class ExclusiveOffersNotificationsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
    private readonly notificationService: NotificationsCommonService,
  ) {}

  private getAppUrl(creatorUsername: string) {
    return new URL(`/creator/${creatorUsername}/offers`, this.config.get('APP_FE_ORIGIN')).toString();
  }

  public async sendOffersNewNotification(
    offer: Pick<Prisma.OfferPlatformModel, 'id'>,
    tx: PrismaTransaction = this.prisma.$,
  ): Promise<void> {
    const record = await tx.offerExclusive.findUniqueOrThrow({
      where: { id: offer.id },
      select: {
        id: true,
        title: true,
        creator: { select: { id: true, username: true, settings: { select: { siteSlug: true } } } },
      },
    });

    const subscribers = await tx.subscription.findMany({
      where: { subscribedToId: record.creator.id },
      select: { subscriberId: true },
    });

    await this.notificationService.sendStandardNotification(
      NotificationType.EXCLUSIVE_OFFERS_NEW,
      { offerExclusiveId: record.id },
      {
        creatorUsername: record.creator.username,
        url: this.getAppUrl(record.creator.settings!.siteSlug),
      },
      subscribers.map((subscriber) => subscriber.subscriberId),
      tx,
    );
  }
}
