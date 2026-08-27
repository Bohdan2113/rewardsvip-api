import { ConfigService, PrismaService } from '@app/common';
import { Prisma } from '@app/common/prisma/.generated/client';
import { NotificationType } from '@app/common/prisma/.generated/enums';
import { PrismaTransaction } from '@app/common/prisma/prisma.types';
import { Injectable } from '@nestjs/common';
import { NotificationsCommonService } from '../../notifications/services/notifications.common.service';

@Injectable()
export class LootboxesNotificationsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
    private readonly notificationService: NotificationsCommonService,
  ) {}

  private getAppUrl(creatorUsername: string) {
    return new URL(`/creator/${creatorUsername}/cases`, this.config.get('APP_FE_ORIGIN')).toString();
  }

  public async sendCaseNewNotification(
    lootbox: Pick<Prisma.LootboxModel, 'id'>,
    tx: PrismaTransaction = this.prisma.$,
  ): Promise<void> {
    const record = await tx.lootbox.findUniqueOrThrow({
      where: { id: lootbox.id },
      select: {
        id: true,
        name: true,
        userId: true,
        user: { select: { username: true, settings: { select: { siteSlug: true } } } },
      },
    });

    const subscribers = await tx.subscription.findMany({
      where: { subscribedToId: record.userId },
      select: { subscriberId: true },
    });

    await this.notificationService.sendStandardNotification(
      NotificationType.CASE_NEW,
      { lootboxId: record.id },
      {
        caseName: record.name,
        creatorUsername: record.user.username,
        url: this.getAppUrl(record.user.settings!.siteSlug),
      },
      subscribers.map((subscription) => subscription.subscriberId),
      tx,
    );
  }
}
