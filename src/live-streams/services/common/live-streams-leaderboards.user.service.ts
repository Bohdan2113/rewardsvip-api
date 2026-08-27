import { PrismaService } from '@app/common';
import {
  LiveStreamLeaderboardRule,
  LiveStreamLeaderboardStatus,
  Prisma,
  ProviderEnum,
} from '@app/common/prisma/.generated/client';
import { PaginatedQuery } from '@app/common/shared/dto/requests/query/paginated.query';
import { PaginatedResponseShape } from '@app/common/shared/dto/response/paginated.response';
import { BadRequestException, Injectable } from '@nestjs/common';
import { Decimal } from '@prisma/client/runtime/client';
import { LiveStreamLeaderboardActiveProgressUserResponse } from 'src/live-streams/dto/responses/live-stream-leaderboard-active-progress.user.response';
import { LiveStreamLeaderboardMetadataUserResponse } from 'src/live-streams/dto/responses/live-stream-leaderboard-metadata.user.response';
import { LiveStreamLeaderboardPrizePublicResponse } from 'src/live-streams/dto/responses/live-stream-leaderboard-prize.public.response';

@Injectable()
export class LiveStreamsLeaderboardsUserService {
  constructor(private readonly prisma: PrismaService) {}

  public async findLiveStreamLeaderboardMetadata(
    userId: string,
    leaderboardId: string,
  ): Promise<LiveStreamLeaderboardMetadataUserResponse> {
    const leaderboard = await this.prisma.$.liveStreamLeaderboard.findFirst({
      where: { id: leaderboardId },
      select: { id: true, creatorId: true, rules: true, startedAt: true, endedAt: true },
    });

    if (!leaderboard) {
      throw new BadRequestException({ code: 'LEADERBOARD_NOT_FOUND' });
    }

    if (leaderboard.creatorId) {
      const subscription = await this.prisma.$.subscription.count({
        where: { subscriberId: userId, subscribedToId: leaderboard.creatorId },
      });

      if (!subscription) {
        throw new BadRequestException({ code: 'SUBSCRIPTION_NOT_SUBSCRIBER' });
      }
    }

    const excludes = await this.prisma.$.liveStreamLeaderboardExclude.findMany({
      select: { userId: true },
      where: {
        OR: [{ leaderboardId: leaderboard.id }, { leaderboardId: null, creatorId: leaderboard.creatorId ?? null }],
      },
    });

    const records = await this.prisma.$.liveStreamWatch.groupBy({
      by: ['userId'],
      _sum: { points: true },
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

    const position = records.find((record) => record.userId === userId);
    const order = records.findIndex((record) => record.userId === userId);

    const prize = await this.prisma.$.liveStreamLeaderboardPrize.findFirst({
      where: { leaderboardId: leaderboard.id, order: order + 1 },
      select: LiveStreamLeaderboardPrizePublicResponse.prismaSelect(),
    });

    return { order: order + 1, points: new Decimal(position?._sum.points ?? 0), prize };
  }

  public async findActiveLiveStreamLeaderboardsProgress(
    userId: string,
    query: PaginatedQuery,
  ): Promise<PaginatedResponseShape<LiveStreamLeaderboardActiveProgressUserResponse>> {
    const { data: leaderboards, total } = await this.prisma.$.liveStreamLeaderboard.findManyWithCount(
      { skip: query.skip, take: query.take },
      {
        where: {
          status: LiveStreamLeaderboardStatus.ACTIVE,
          creatorId: { not: null },
          isPaused: false,
          records: { some: { userId } },
        },
        select: LiveStreamLeaderboardActiveProgressUserResponse.prismaSelect(),
        orderBy: { startedAt: Prisma.SortOrder.desc },
      },
    );

    const userRecords = await this.prisma.$.liveStreamLeaderboardRecord.findMany({
      select: { leaderboardId: true, order: true, points: true, pointsPrevious: true },
      where: {
        leaderboardId: { in: leaderboards.map((l) => l.id) },
        userId,
      },
    });

    const aboveConditions = userRecords
      .filter((record) => record.order > 1)
      .map((record) => ({
        leaderboardId: record.leaderboardId,
        order: record.order - 1,
      }));

    const aboveRecords = aboveConditions.length
      ? await this.prisma.$.liveStreamLeaderboardRecord.findMany({
          select: { leaderboardId: true, points: true },
          where: { OR: aboveConditions },
        })
      : [];

    const userRecordsMap = new Map(userRecords.map((record) => [record.leaderboardId, record]));
    const aboveRecordsMap = new Map(aboveRecords.map((record) => [record.leaderboardId, record]));

    const results = leaderboards.map((leaderboard) => {
      const userRecord = userRecordsMap.get(leaderboard.id);
      if (!userRecord) return undefined;

      const aboveRecord = aboveRecordsMap.get(leaderboard.id) ?? null;

      return {
        ...leaderboard,
        progress: {
          order: userRecord.order,
          pointsBaseline: new Decimal(userRecord.pointsPrevious),
          pointsCurrent: new Decimal(userRecord.points),
          pointsRequired: aboveRecord ? Decimal.max(new Decimal(aboveRecord.points).plus(1), 0) : new Decimal(0),
        },
      };
    });

    return { data: results.flatMap((item) => item ?? []), total };
  }
}
