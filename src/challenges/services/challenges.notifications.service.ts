import { ConfigService, PrismaService } from '@app/common';
import { ChallengeType, NotificationType } from '@app/common/prisma/.generated/enums';
import { PrismaTransaction } from '@app/common/prisma/prisma.types';
import { Injectable } from '@nestjs/common';
import { Prisma } from '../../../libs/common/src/prisma/.generated/client';
import { NotificationsCommonService } from '../../notifications/services/notifications.common.service';

@Injectable()
export class ChallengesNotificationsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
    private readonly notificationService: NotificationsCommonService,
  ) {}

  private getAppUrl(creatorUsername: string, type: ChallengeType) {
    const path = type === ChallengeType.WAGER ? 'wagers' : 'quests';
    return new URL(`/creator/${creatorUsername}/${path}`, this.config.get('APP_FE_ORIGIN')).toString();
  }

  public async sendChallengeNewNotification(
    challenge: Pick<Prisma.ChallengeTemplateModel, 'id'>,
    tx: PrismaTransaction = this.prisma.$,
  ): Promise<void> {
    const record = await tx.storeChallenge.findUniqueOrThrow({
      where: { id: challenge.id },
      select: {
        id: true,
        title: true,
        challengeTemplate: { select: { type: true } },
        store: {
          select: {
            owner: {
              select: {
                id: true,
                username: true,
                settings: { select: { siteSlug: true } },
              },
            },
          },
        },
      },
    });

    const subscribers = await tx.subscription.findMany({
      where: { subscribedToId: record.store.owner!.id },
      select: { subscriberId: true },
    });

    await this.notificationService.sendStandardNotification(
      NotificationType.CHALLENGE_NEW,
      { challengeId: record.id },
      {
        challengeName: record.title!,
        creatorUsername: record.store.owner!.username,
        url: this.getAppUrl(record.store.owner!.settings!.siteSlug, record.challengeTemplate.type),
      },
      subscribers.map((subscription) => subscription.subscriberId),
      tx,
    );
  }

  public async sendChallengeCompleteNotification(
    progress: Pick<Prisma.UserChallengeProgressModel, 'id'>,
    tx: PrismaTransaction = this.prisma.$,
  ): Promise<void> {
    const record = await tx.userChallengeProgress.findUniqueOrThrow({
      where: { id: progress.id },
      select: {
        id: true,
        userId: true,
        storeChallenge: {
          select: {
            title: true,
            challengeTemplate: { select: { type: true, title: true } },
            store: { select: { owner: { select: { username: true, settings: { select: { siteSlug: true } } } } } },
          },
        },
      },
    });

    await this.notificationService.sendStandardNotification(
      NotificationType.CHALLENGE_COMPLETE,
      { challengeProgressId: record.id },
      {
        challengeName: record.storeChallenge.title ?? record.storeChallenge.challengeTemplate.title,
        url: this.getAppUrl(
          record.storeChallenge.store.owner!.settings!.siteSlug,
          record.storeChallenge.challengeTemplate.type,
        ),
      },
      [record.userId],
      tx,
    );
  }

  public async sendChallengeDeclineNotification(
    progress: Pick<Prisma.UserChallengeProgressModel, 'id'>,
    tx: PrismaTransaction = this.prisma.$,
  ): Promise<void> {
    const record = await tx.userChallengeProgress.findUniqueOrThrow({
      where: { id: progress.id },
      select: {
        id: true,
        userId: true,
        storeChallenge: {
          select: {
            title: true,
            challengeTemplate: { select: { type: true, title: true } },
            store: { select: { owner: { select: { username: true, settings: { select: { siteSlug: true } } } } } },
          },
        },
      },
    });

    await this.notificationService.sendStandardNotification(
      NotificationType.CHALLENGE_DECLINE,
      { challengeProgressId: record.id },
      {
        reason: 'Declined by creator',
        challengeName: record.storeChallenge.title ?? record.storeChallenge.challengeTemplate.title,
        url: this.getAppUrl(
          record.storeChallenge.store.owner!.settings!.siteSlug,
          record.storeChallenge.challengeTemplate.type,
        ),
      },
      [record.userId],
      tx,
    );
  }

  public async sendChallengeCanRewardNotifications(
    progressIds: string[],
    tx: PrismaTransaction = this.prisma.$,
  ): Promise<void> {
    const records = await tx.userChallengeProgress.findMany({
      where: { id: { in: progressIds } },
      select: {
        id: true,
        userId: true,
        storeChallenge: {
          select: {
            title: true,
            cashBonus: true,
            rewardAmount: true,
            challengeTemplate: { select: { type: true, title: true } },
            store: { select: { owner: { select: { username: true, settings: { select: { siteSlug: true } } } } } },
          },
        },
      },
    });

    for (const record of records) {
      await this.notificationService.sendStandardNotification(
        record.storeChallenge.challengeTemplate.type === ChallengeType.WAGER
          ? NotificationType.CHALLENGE_WAGER_CAN_REWARD
          : NotificationType.CHALLENGE_CAN_REWARD,
        { challengeProgressId: record.id },
        {
          challengeName: record.storeChallenge.title ?? record.storeChallenge.challengeTemplate.title,
          rewardAmount: record.storeChallenge.rewardAmount,
          cashBonus: record.storeChallenge.cashBonus,

          url: this.getAppUrl(
            record.storeChallenge.store.owner!.settings!.siteSlug,
            record.storeChallenge.challengeTemplate.type,
          ),
        },
        [record.userId],
        tx,
      );
    }
  }
}
