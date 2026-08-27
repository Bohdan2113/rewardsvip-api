import { ConfigService, PrismaService } from '@app/common';
import { Prisma } from '@app/common/prisma/.generated/client';
import { NotificationType } from '@app/common/prisma/.generated/enums';
import { PrismaTransaction } from '@app/common/prisma/prisma.types';
import { Injectable } from '@nestjs/common';
import { NotificationsCommonService } from '../../notifications/services/notifications.common.service';

@Injectable()
export class LeaderboardsNotificationsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
    private readonly notificationService: NotificationsCommonService,
  ) {}

  private getAppUrl(creatorUsername: string) {
    return new URL(`/creator/${creatorUsername}/leaderboards`, this.config.get('APP_FE_ORIGIN')).toString();
  }

  public async sendLeaderboardPlacementNotifications(
    leaderboard: Pick<Prisma.LeaderboardModel, 'id'>,
    tx: PrismaTransaction = this.prisma.$,
  ): Promise<void> {
    const records = await tx.leaderboardRecord.findMany({
      where: { leaderboardId: leaderboard.id, referral: { subscriptionReferral: { subscription: {} } } },
      select: {
        order: true,
        referral: {
          select: { subscriptionReferral: { select: { subscription: { select: { subscriberId: true } } } } },
        },
        leaderboard: {
          select: {
            id: true,
            name: true,
            creator: { select: { username: true, settings: { select: { siteSlug: true } } } },
          },
        },
      },
    });

    for (const record of records) {
      await this.notificationService.sendStandardNotification(
        NotificationType.LEADERBOARD_PLACEMENT,
        { leaderboardId: record.leaderboard.id },
        {
          rank: record.order,
          leaderboardName: record.leaderboard.name,
          url: this.getAppUrl(record.leaderboard.creator.settings!.siteSlug),
        },
        [record.referral!.subscriptionReferral!.subscription.subscriberId],
        tx,
      );
    }
  }

  public async sendLeaderboardNewNotification(
    leaderboard: Pick<Prisma.LeaderboardModel, 'id'>,
    tx: PrismaTransaction = this.prisma.$,
  ): Promise<void> {
    const record = await tx.leaderboard.findUniqueOrThrow({
      where: { id: leaderboard.id },
      select: {
        id: true,
        name: true,
        creator: { select: { id: true, username: true, settings: { select: { siteSlug: true } } } },
      },
    });

    const subscribers = await tx.subscription.findMany({
      where: { subscribedToId: record.creator.id },
      select: { subscriberId: true },
    });

    await this.notificationService.sendStandardNotification(
      NotificationType.LEADERBOARD_NEW,
      { leaderboardId: record.id },
      {
        leaderboardName: record.name,
        creatorUsername: record.creator.username,
        url: this.getAppUrl(record.creator.settings!.siteSlug),
      },
      subscribers.map((subscriber) => subscriber.subscriberId),
      tx,
    );
  }
}
