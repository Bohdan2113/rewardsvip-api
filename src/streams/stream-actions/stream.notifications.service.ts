import { Prisma } from '@app/common/prisma/.generated/client';
import { NotificationType } from '@app/common/prisma/.generated/enums';
import { PrismaService } from '@app/common/prisma/prisma.service';
import { PrismaTransaction } from '@app/common/prisma/prisma.types';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '../../../libs/common/src';
import { NotificationsCommonService } from '../../notifications/services/notifications.common.service';

@Injectable()
export class StreamNotificationsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
    private readonly notificationService: NotificationsCommonService,
  ) {}

  private getAppUrl(creatorUsername: string) {
    return new URL(`/creator/${creatorUsername}`, this.config.get('APP_FE_ORIGIN')).toString();
  }

  public async sendStreamOnlineNotification(
    creator: Pick<Prisma.UserModel, 'id'>,
    tx: PrismaTransaction = this.prisma.$,
  ): Promise<void> {
    const record = await tx.user.findUniqueOrThrow({
      where: { id: creator.id },
      select: { id: true, username: true, settings: { select: { siteSlug: true } } },
    });
    const subscribers = await tx.subscription.findMany({
      where: { subscribedToId: record.id },
      select: { subscriberId: true },
    });

    await this.notificationService.sendStandardNotification(
      NotificationType.STREAM_ONLINE,
      { creatorId: record.id },
      {
        creatorUsername: record.username,
        url: this.getAppUrl(record.settings!.siteSlug),
      },
      subscribers.map((subscription) => subscription.subscriberId),
      tx,
    );
  }
}
