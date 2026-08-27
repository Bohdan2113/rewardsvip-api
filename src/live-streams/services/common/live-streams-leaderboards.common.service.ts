import { PrismaService } from '@app/common';
import {
  LiveStreamLeaderboard,
  LiveStreamLeaderboardPeriod,
  LiveStreamLeaderboardRule,
  LiveStreamLeaderboardStatus,
  Prisma,
  ProviderEnum,
} from '@app/common/prisma/.generated/client';
import { Decimal } from '@app/common/prisma/.generated/internal/prismaNamespace';
import { PrismaTransaction } from '@app/common/prisma/prisma.types';
import { InjectQueue } from '@nestjs/bullmq';
import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { Queue } from 'bullmq';
import crypto from 'crypto';
import { DateTime, Interval } from 'luxon';
import { MurLock } from 'murlock';
import { LEADERBOARD_PERIOD_TO_LUXON_UNIT } from 'src/live-streams/live-streams.const';
import { QueueLeaderboardsTask, QueueName } from 'src/live-streams/live-streams.enum';
import { CreateSupportTicketCreatorBody } from 'src/support-tickets/dto/requests/body/create-support-ticket.creator.body';
import { SupportTicketsAdminService } from 'src/support-tickets/services/support-tickets.admin.service';
import { SupportTicketsCreatorService } from 'src/support-tickets/services/support-tickets.creator.service';
import { WebSocketEvent } from 'src/websockets/websockets.enum';
import { WebSocketsGateway } from 'src/websockets/websockets.gateway';

@Injectable()
export class LiveStreamsLeaderboardsCommonService {
  constructor(
    @InjectQueue(QueueName.LIVE_STREAMS_LEADERBOARDS_QUEUE)
    private readonly queue: Queue<Pick<LiveStreamLeaderboard, 'id'>, QueueLeaderboardsTask>,

    private readonly prisma: PrismaService,
    private readonly webSockets: WebSocketsGateway,
    private readonly supportTicketsAdminService: SupportTicketsAdminService,
    private readonly supportTicketsCreatorService: SupportTicketsCreatorService,
  ) {}

  private readonly logger = new Logger(LiveStreamsLeaderboardsCommonService.name);

  @MurLock(10000, 'leaderboard-start', 'leaderboardId')
  public async startLeaderboard(leaderboardId: string): Promise<void> {
    const leaderboard = await this.prisma.$.liveStreamLeaderboard.findFirst({
      where: { id: leaderboardId, status: LiveStreamLeaderboardStatus.PENDING },
      select: { id: true },
    });

    if (!leaderboard) {
      return this.logger.log('Leaderboard not found:', leaderboardId);
    }

    await this.prisma.$.liveStreamLeaderboard.updateMany({
      where: { id: leaderboard.id },
      data: { status: LiveStreamLeaderboardStatus.ACTIVE },
    });
  }

  @MurLock(10000, 'leaderboard-complete', 'leaderboardId')
  public async completeLeaderboard(leaderboardId: string): Promise<void> {
    const [leaderboard, requests] = await Promise.all([
      this.prisma.$.liveStreamLeaderboard.findFirst({
        where: { id: leaderboardId, status: LiveStreamLeaderboardStatus.ACTIVE },
        select: { id: true, name: true, creatorId: true, autoRecreate: true },
      }),
      this.prisma.$.liveStreamLeaderboardRecord.findMany({
        select: { id: true, order: true, userId: true, prize: { select: { cash: true } } },
        where: {
          prize: { cash: { gt: 0 } },
          leaderboardId: leaderboardId,
          user: { walletUsdtERC20: null, walletUsdtTRC20: null },
        },
      }),
    ]);

    if (!leaderboard) {
      return this.logger.log('Leaderboard not found:', leaderboardId);
    }

    await this.prisma.$.$transaction(async (tx) => {
      for (const request of requests.filter((request) => request.prize.cash)) {
        const body: CreateSupportTicketCreatorBody = {
          userId: request.userId!,
          title: `You are the leaderboard winner`,
          message: `You are the leaderboard winner. We couldn't find any wallet addresses in your profile to send your prize. Please enter them in your profile or send them to this chat.`,
        };

        const ticket = leaderboard.creatorId
          ? await this.supportTicketsCreatorService.createTicket(leaderboard.creatorId, body, tx)
          : await this.supportTicketsAdminService.createTicket(body, tx);

        await tx.liveStreamLeaderboardRecord.updateMany({
          data: { supportTicketId: ticket.id },
          where: { leaderboardId: leaderboard.id, order: request.order },
        });
      }

      if (leaderboard.autoRecreate) {
        await this.recreateLeaderboard(leaderboard.id, tx);
      }

      await tx.liveStreamLeaderboard.updateMany({
        where: { id: leaderboard.id },
        data: { status: LiveStreamLeaderboardStatus.FINISHED },
      });
    });
  }

  @MurLock(10000, 'leaderboard-recreate', 'leaderboardId')
  public async recreateLeaderboard(leaderboardId: string, tx: PrismaTransaction = this.prisma.$): Promise<void> {
    const exists = await tx.liveStreamLeaderboard.findFirst({
      where: { id: leaderboardId, autoRecreate: true },
      include: { prizes: { select: { order: true, cash: true } } },
    });

    if (!exists) {
      throw new BadRequestException({ code: 'LEADERBOARD_NOT_FOUND' });
    }

    const interval = Interval.fromDateTimes(exists.startedAt, exists.endedAt).toDuration();

    const startedAt =
      exists.period && exists.period === LiveStreamLeaderboardPeriod.CUSTOM
        ? DateTime.fromJSDate(exists.startedAt).plus(interval).toJSDate()
        : DateTime.fromJSDate(exists.startedAt)
            .plus({ [LEADERBOARD_PERIOD_TO_LUXON_UNIT[exists.period]]: 1 })
            .startOf(LEADERBOARD_PERIOD_TO_LUXON_UNIT[exists.period])
            .toJSDate();

    const endedAt =
      exists.period && exists.period === LiveStreamLeaderboardPeriod.CUSTOM
        ? DateTime.fromJSDate(exists.endedAt).plus(interval).toJSDate()
        : DateTime.fromJSDate(exists.endedAt)
            .plus({ [LEADERBOARD_PERIOD_TO_LUXON_UNIT[exists.period]]: 1 })
            .startOf(LEADERBOARD_PERIOD_TO_LUXON_UNIT[exists.period])
            .toJSDate();

    await tx.liveStreamLeaderboard.update({
      where: { id: exists.id },
      data: { autoRecreate: false, isPrimary: false },
    });

    const leaderboard = await tx.liveStreamLeaderboard.create({
      select: { id: true, startedAt: true, endedAt: true },
      data: {
        name: exists.name,
        period: exists.period,
        creatorId: exists.creatorId,
        isPrimary: exists.isPrimary,
        autoRecreate: exists.autoRecreate,
        maskUsernames: exists.maskUsernames,
        startedAt: startedAt,
        endedAt: endedAt,
        positionsTotalCount: exists.positionsTotalCount,
        positionsTopCash: exists.positionsTopCash,
        positionsSummaryCash: exists.positionsSummaryCash,
        prizes: { createMany: { data: exists.prizes } },
      },
    });

    await this.queue.add(QueueLeaderboardsTask.START_LEADERBOARD, leaderboard, {
      jobId: crypto
        .createHash('md5')
        .update(QueueLeaderboardsTask.START_LEADERBOARD)
        .update(leaderboard.id)
        .digest('hex'),
      delay: DateTime.fromJSDate(leaderboard.startedAt).diffNow('milliseconds').as('milliseconds'),
    });

    await this.queue.add(QueueLeaderboardsTask.COMPLETE_LEADERBOARD, leaderboard, {
      jobId: crypto
        .createHash('md5')
        .update(QueueLeaderboardsTask.COMPLETE_LEADERBOARD)
        .update(leaderboard.id)
        .digest('hex'),
      delay: DateTime.fromJSDate(leaderboard.endedAt).diffNow('milliseconds').as('milliseconds'),
    });
  }

  @MurLock(55000, 'live-stream-leaderboards')
  public async syncAllActiveLeaderboards() {
    const leaderboards = await this.prisma.$.liveStreamLeaderboard.findMany({
      select: { id: true },
      where: {
        isPaused: false,
        startedAt: { lte: DateTime.now().toJSDate() },
        endedAt: { gte: DateTime.now().toJSDate() },
      },
    });

    await this.prisma.$.$transaction(async (tx) => {
      for (const leaderboard of leaderboards) {
        await this.syncLeaderboard(leaderboard.id, tx);
      }
    });
  }

  @MurLock(55000, 'live-stream-leaderboard', 'leaderboardId')
  public async syncLeaderboard(leaderboardId: string, tx: PrismaTransaction = this.prisma.$) {
    const leaderboard = await tx.liveStreamLeaderboard.findUniqueOrThrow({
      where: { id: leaderboardId },
      select: {
        id: true,
        creatorId: true,
        rules: true,
        positionsTotalCount: true,
        startedAt: true,
        endedAt: true,
        records: {
          select: {
            userId: true,
            order: true,
            orderPrevious: true,
            orderPreviousUpdatedAt: true,
            pointsPrevious: true,
          },
        },
      },
    });

    const excludes = await tx.liveStreamLeaderboardExclude.findMany({
      select: { userId: true },
      where: {
        OR: [{ leaderboardId: leaderboard.id }, { leaderboardId: null, creatorId: leaderboard.creatorId ?? null }],
      },
    });

    const points = await tx.liveStreamWatch.groupBy({
      by: ['userId'],
      _sum: { points: true },
      take: leaderboard.positionsTotalCount,
      orderBy: { _sum: { points: Prisma.SortOrder.desc } },
      where: {
        userId: { notIn: excludes.map((exclude) => exclude.userId) },
        liveStream: { creatorId: leaderboard.creatorId ?? Prisma.skip },
        createdAt: { gte: leaderboard.startedAt, lte: leaderboard.endedAt },
        user: {
          subscriptions: leaderboard.creatorId ? { some: { subscribedToId: leaderboard.creatorId } } : Prisma.skip,
          emailVerified: leaderboard.rules.includes(LiveStreamLeaderboardRule.EMAIL_VERIFIED)
            ? leaderboard.rules.includes(LiveStreamLeaderboardRule.EMAIL_VERIFIED)
            : Prisma.skip,
          oauthTokens: leaderboard.rules.includes(LiveStreamLeaderboardRule.KICK_OR_TWITCH_CONNECTED)
            ? { some: { provider: { in: [ProviderEnum.KICK, ProviderEnum.TWITCH] } } }
            : Prisma.skip,
        },
      },
    });

    const users = await tx.user.findMany({
      select: { id: true, username: true },
      where: { id: { in: points.map((point) => point.userId) } },
    });

    const records = points.map<Prisma.LiveStreamLeaderboardRecordCreateManyInput>((record, index) => {
      const prevPosition = leaderboard.records.find((position) => {
        return position.userId === record.userId && typeof position.userId === 'string';
      });

      const needPrevUpdate = prevPosition
        ? DateTime.now().diff(DateTime.fromJSDate(prevPosition.orderPreviousUpdatedAt)).as('hours') >= 1
        : true;

      return {
        order: index + 1,

        orderPrevious: needPrevUpdate ? index + 1 : (prevPosition?.orderPrevious ?? Prisma.skip),
        orderPreviousUpdatedAt: needPrevUpdate ? new Date() : (prevPosition?.orderPreviousUpdatedAt ?? Prisma.skip),
        pointsPrevious: needPrevUpdate ? (record._sum.points ?? 0) : (prevPosition?.pointsPrevious ?? Prisma.skip),

        userId: record.userId,
        leaderboardId: leaderboard.id,

        points: record._sum.points ?? 0,
        username: users.find((user) => user.id === record.userId)!.username,
      };
    });

    await tx.liveStreamLeaderboard.update({
      where: { id: leaderboard.id },
      data: { positionsTotalPoints: Decimal.sum(...points.map((point) => point._sum.points ?? 0), 0) },
    });

    await tx.liveStreamLeaderboardRecord.deleteMany({
      where: { leaderboardId: leaderboard.id, order: { lte: points.length } },
    });

    await tx.liveStreamLeaderboardRecord.updateMany({
      where: { leaderboardId: leaderboard.id, order: { gt: points.length } },
      data: { userId: null, username: null, points: 0 },
    });

    await tx.liveStreamLeaderboardRecord.createMany({ data: records });

    await this.webSockets.sendToAll(WebSocketEvent.LIVE_STREAM_LEADERBOARD_UPDATED, { id: leaderboard.id });
  }
}
