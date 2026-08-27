import { InjectQueue } from '@nestjs/bullmq';
import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { Queue } from 'bullmq';
import crypto from 'crypto';
import { DateTime, Interval } from 'luxon';
import { MurLock } from 'murlock';
import { LeaderboardsNotificationsService } from 'src/leaderboards/services/leaderboards.notifications.service';
import { LEADERBOARD_PERIOD_TO_LUXON_UNIT } from 'src/live-streams/live-streams.const';
import { SupportTicketsCreatorService } from 'src/support-tickets/services/support-tickets.creator.service';
import { TransactionCommonService } from 'src/transactions/services/transaction.common.service';
import { PrismaService } from '../../../libs/common/src';
import {
  Leaderboard,
  LeaderboardPeriod,
  LeaderboardStatus,
  Prisma,
  TransactionTag,
  TransactionType,
  WalletType,
} from '../../../libs/common/src/prisma/.generated/client';
import { Decimal } from '../../../libs/common/src/prisma/.generated/internal/prismaNamespace';
import { PrismaTransaction } from '../../../libs/common/src/prisma/prisma.types';
import { WebSocketEvent } from '../../websockets/websockets.enum';
import { WebSocketsGateway } from '../../websockets/websockets.gateway';
import { QueueName, QueueTask } from '../leaderboards.enum';

@Injectable()
export class LeaderboardsCommonService {
  constructor(
    @InjectQueue(QueueName.LEADERBOARDS_QUEUE)
    private readonly queue: Queue<Pick<Leaderboard, 'id'>, QueueTask>,

    private readonly prisma: PrismaService,
    private readonly webSockets: WebSocketsGateway,
    private readonly supportTicketsService: SupportTicketsCreatorService,
    private readonly transactionCommonService: TransactionCommonService,
    private readonly leaderboardsNotificationsService: LeaderboardsNotificationsService,
  ) {}

  private readonly logger = new Logger(LeaderboardsCommonService.name);

  @MurLock(10000, 'leaderboard-start', 'leaderboardId')
  public async startLeaderboard(leaderboardId: string): Promise<void> {
    const leaderboard = await this.prisma.$.leaderboard.findFirst({
      where: { id: leaderboardId, status: LeaderboardStatus.PENDING },
      select: { id: true },
    });

    if (!leaderboard) {
      return this.logger.log('Leaderboard not found:', leaderboardId);
    }

    await this.prisma.$.$transaction(async (tx) => {
      await tx.leaderboard.updateMany({
        where: { id: leaderboard.id },
        data: { status: LeaderboardStatus.ACTIVE },
      });

      await this.leaderboardsNotificationsService.sendLeaderboardNewNotification(leaderboard, tx);
    });
  }

  @MurLock(10000, 'leaderboard-complete', 'leaderboardId')
  public async completeLeaderboard(leaderboardId: string): Promise<void> {
    const [leaderboard, requests] = await Promise.all([
      this.prisma.$.leaderboard.findFirst({
        where: { id: leaderboardId, status: LeaderboardStatus.ACTIVE },
        select: {
          id: true,
          name: true,
          creatorId: true,
          autoRecreate: true,
          creator: { select: { id: true, store: { select: { id: true } } } },
        },
      }),
      this.prisma.$.leaderboardRecord.findMany({
        select: {
          id: true,
          order: true,
          prize: { select: { cash: true, points: true } },
          referral: {
            select: { subscriptionReferral: { select: { subscription: { select: { subscriberId: true } } } } },
          },
        },
        where: {
          leaderboardId: leaderboardId,
          referral: { subscriptionReferral: { subscription: {} } },
          prize: { OR: [{ cash: { gt: 0 } }, { points: { gt: 0 } }] },
        },
      }),
    ]);

    if (!leaderboard) {
      return this.logger.log('Leaderboard not found:', leaderboardId);
    }

    await this.prisma.$.$transaction(async (tx) => {
      for (const request of requests.filter((request) => request.prize.points)) {
        await this.transactionCommonService.createWalletTransaction(
          {
            type: TransactionType.CREDIT,
            tag: TransactionTag.LEADERBOARD,
            amount: request.prize.points!,
            leaderboardRecordId: request.id,
          },
          {
            type: WalletType.STREAMER,
            storeId: leaderboard.creator.store!.id,
            userId: request.referral!.subscriptionReferral!.subscription.subscriberId,
          },
          tx,
        );
      }

      for (const request of requests.filter((request) => request.prize.cash)) {
        const ticket = await this.supportTicketsService.createTicket(
          leaderboard.creatorId,
          {
            userId: request.referral!.subscriptionReferral!.subscription!.subscriberId,
            title: `You are the leaderboard winner`,
            message: 'You are the leaderboard winner. Our manager will contact you to clarify the details.',
          },
          tx,
        );

        await tx.leaderboardRecord.updateMany({
          data: { supportTicketId: ticket.id },
          where: { leaderboardId: leaderboard.id, order: request.order },
        });
      }

      if (leaderboard.autoRecreate) {
        await this.recreateLeaderboard(leaderboard.id, tx);
      }

      await tx.leaderboard.updateMany({
        where: { id: leaderboard.id },
        data: { status: LeaderboardStatus.FINISHED },
      });

      await this.leaderboardsNotificationsService.sendLeaderboardPlacementNotifications(leaderboard, tx);
    });
  }

  @MurLock(10000, 'leaderboard-recreate', 'leaderboardId')
  public async recreateLeaderboard(leaderboardId: string, tx: PrismaTransaction = this.prisma.$): Promise<void> {
    const exists = await tx.leaderboard.findFirst({
      where: { id: leaderboardId, autoRecreate: true },
      include: { prizes: { select: { order: true, points: true, cash: true } } },
    });

    if (!exists) {
      throw new BadRequestException({ code: 'LEADERBOARD_NOT_FOUND' });
    }

    const interval = Interval.fromDateTimes(exists.startedAt, exists.endedAt).toDuration();

    const startedAt =
      exists.period && exists.period === LeaderboardPeriod.CUSTOM
        ? DateTime.fromJSDate(exists.startedAt).plus(interval).toJSDate()
        : DateTime.fromJSDate(exists.startedAt)
            .plus({ [LEADERBOARD_PERIOD_TO_LUXON_UNIT[exists.period]]: 1 })
            .startOf(LEADERBOARD_PERIOD_TO_LUXON_UNIT[exists.period])
            .toJSDate();

    const endedAt =
      exists.period && exists.period === LeaderboardPeriod.CUSTOM
        ? DateTime.fromJSDate(exists.endedAt).plus(interval).toJSDate()
        : DateTime.fromJSDate(exists.endedAt)
            .plus({ [LEADERBOARD_PERIOD_TO_LUXON_UNIT[exists.period]]: 1 })
            .startOf(LEADERBOARD_PERIOD_TO_LUXON_UNIT[exists.period])
            .toJSDate();

    await tx.leaderboard.update({ where: { id: exists.id }, data: { autoRecreate: false } });

    const leaderboard = await tx.leaderboard.create({
      select: { id: true, startedAt: true, endedAt: true },
      data: {
        name: exists.name,
        period: exists.period,
        startedAt: startedAt,
        endedAt: endedAt,
        providerId: exists.providerId,
        creatorId: exists.creatorId,
        autoRecreate: exists.autoRecreate,
        maskUsernames: exists.maskUsernames,
        positionsTopCash: exists.positionsTopCash,
        positionsSummaryCash: exists.positionsSummaryCash,
        positionsTotalCount: exists.positionsTotalCount,
        positionsTopPoints: exists.positionsTopPoints,
        positionsSummaryPoints: exists.positionsSummaryPoints,
        prizes: { createMany: { data: exists.prizes } },
      },
    });

    await this.queue.add(QueueTask.START_LEADERBOARD, leaderboard, {
      jobId: crypto.createHash('md5').update(QueueTask.START_LEADERBOARD).update(leaderboard.id).digest('hex'),
      delay: DateTime.fromJSDate(leaderboard.startedAt).diffNow('milliseconds').as('milliseconds'),
    });
    await this.queue.add(QueueTask.COMPLETE_LEADERBOARD, leaderboard, {
      jobId: crypto.createHash('md5').update(QueueTask.COMPLETE_LEADERBOARD).update(leaderboard.id).digest('hex'),
      delay: DateTime.fromJSDate(leaderboard.endedAt).diffNow('milliseconds').as('milliseconds'),
    });
  }

  public async syncLeaderboard(leaderboardId: string, tx: PrismaTransaction = this.prisma.$) {
    const leaderboard = await tx.leaderboard.findUniqueOrThrow({
      where: { id: leaderboardId },
      select: {
        id: true,
        provider: true,
        creatorId: true,
        startedAt: true,
        endedAt: true,
        positionsTotalCount: true,
        records: {
          select: {
            order: true,
            casinoUsername: true,
            orderPrevious: true,
            orderPreviousUpdatedAt: true,
            wageredPrevious: true,
          },
        },
      },
    });

    const excludes = await tx.leaderboardExclude.findMany({
      select: { casinoUsername: true },
      where: {
        creatorId: leaderboard.creatorId,
        providerId: leaderboard.provider.id,
        OR: [{ leaderboardId: leaderboard.id }, { leaderboardId: null }],
      },
    });

    const wagers = await tx.casinoWager.groupBy({
      _sum: { wagered: true },
      take: leaderboard.positionsTotalCount,

      by: ['providerId', 'casinoUsername'],
      orderBy: { _sum: { wagered: Prisma.SortOrder.desc } },

      where: {
        creatorId: leaderboard.creatorId,
        providerId: leaderboard.provider.id,
        createdAt: { gte: leaderboard.startedAt, lte: leaderboard.endedAt },
        NOT: { OR: excludes.map((ref) => ({ casinoUsername: ref.casinoUsername })) },
      },
    });

    const records = wagers.map<Prisma.LeaderboardRecordCreateManyInput>((record, index) => {
      const prevPosition = leaderboard.records.find((position) => {
        return position.casinoUsername === record.casinoUsername && typeof position.casinoUsername === 'string';
      });

      const needPrevUpdate = prevPosition
        ? DateTime.now().diff(DateTime.fromJSDate(prevPosition.orderPreviousUpdatedAt)).as('hours') >= 1
        : true;

      return {
        order: index + 1,

        orderPrevious: needPrevUpdate ? index + 1 : (prevPosition?.orderPrevious ?? Prisma.skip),
        orderPreviousUpdatedAt: needPrevUpdate ? new Date() : (prevPosition?.orderPreviousUpdatedAt ?? Prisma.skip),
        wageredPrevious: needPrevUpdate ? (record._sum.wagered ?? 0) : (prevPosition?.wageredPrevious ?? Prisma.skip),

        leaderboardId: leaderboard.id,
        providerId: leaderboard.provider.id,

        wagered: record._sum.wagered ?? 0,
        casinoUsername: record.casinoUsername,
      };
    });

    await tx.leaderboard.update({
      where: { id: leaderboard.id },
      data: { positionsTotalWagers: Decimal.sum(...wagers.map((wager) => wager._sum.wagered ?? 0), 0) },
    });

    await tx.leaderboardRecord.deleteMany({
      where: { leaderboardId: leaderboard.id, order: { lte: wagers.length } },
    });

    await tx.leaderboardRecord.updateMany({
      where: { leaderboardId: leaderboard.id, order: { gt: wagers.length } },
      data: { casinoUsername: null, wagered: 0 },
    });

    await tx.leaderboardRecord.createMany({ data: records });

    await this.webSockets.sendToAll(WebSocketEvent.LEADERBOARD_UPDATED, { id: leaderboard.id });
  }
}
