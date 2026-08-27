import { ConfigService, PrismaService } from '@app/common';
import { Prisma } from '@app/common/prisma/.generated/client';
import { NotificationType } from '@app/common/prisma/.generated/enums';
import { PrismaTransaction } from '@app/common/prisma/prisma.types';
import { Injectable } from '@nestjs/common';
import { NotificationsCommonService } from 'src/notifications/services/notifications.common.service';

@Injectable()
export class LiveStreamsNotificationsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
    private readonly notificationService: NotificationsCommonService,
  ) {}

  private getAppUrl(creatorSlug: string) {
    return new URL(`/live/${creatorSlug}`, this.config.get('APP_FE_ORIGIN')).toString();
  }

  public async sendStreamStartedNotification(
    stream: Pick<Prisma.LiveStreamModel, 'id'>,
    tx: PrismaTransaction = this.prisma.$,
  ): Promise<void> {
    const record = await tx.liveStream.findUniqueOrThrow({
      where: { id: stream.id },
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

    return await this.notificationService.sendStandardNotification(
      NotificationType.LIVE_STREAM_STARTED,
      { creatorId: record.creator.id, liveStreamId: record.id },
      {
        url: this.getAppUrl(record.creator.settings!.siteSlug),
        creatorUsername: record.creator.username,
        title: record.title,
      },
      subscribers.map((subscriber) => subscriber.subscriberId),
      tx,
    );
  }
}
