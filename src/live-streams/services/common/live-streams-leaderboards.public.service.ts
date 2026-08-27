import { PrismaService } from '@app/common';
import { LiveStreamLeaderboardStatus, Prisma, UserRole } from '@app/common/prisma/.generated/client';
import { Decimal } from '@app/common/prisma/.generated/internal/prismaNamespace';
import { PaginatedResponseShape } from '@app/common/shared/dto/response/paginated.response';
import { BadRequestException, Injectable } from '@nestjs/common';
import { DateTime } from 'luxon';
import { FindLeaderboardsPrizesPublicQuerySort } from 'src/leaderboards/dto/requests/query/find-leaderboards-prizes.public.query';
import { LeaderboardDashboardResponse } from 'src/leaderboards/dto/responses/leaderboard-dashboard.response';
import {
  FindLiveStreamsLeaderboardsPrizesPublicQuery,
  FindLiveStreamsLeaderboardsPrizesPublicQuerySort,
} from 'src/live-streams/dto/requests/query/find-live-streams-leaderboards-prizes.public.query';
import {
  FindLiveStreamsLeaderboardsRecordsPublicQuery,
  FindLiveStreamsLeaderboardsRecordsPublicQuerySort,
} from 'src/live-streams/dto/requests/query/find-live-streams-leaderboards-records.public.query';
import {
  FindLiveStreamsLeaderboardsPublicQuery,
  FindLiveStreamsLeaderboardsPublicQuerySort,
} from 'src/live-streams/dto/requests/query/find-live-streams-leaderboards.public.query';
import { LiveStreamLeaderboardPrizePublicResponse } from 'src/live-streams/dto/responses/live-stream-leaderboard-prize.public.response';
import { LiveStreamLeaderboardRecordPublicResponse } from 'src/live-streams/dto/responses/live-stream-leaderboard-record.public.response';
import { LiveStreamLeaderboardPublicResponse } from 'src/live-streams/dto/responses/live-stream-leaderboard.public.response';

@Injectable()
export class LiveStreamsLeaderboardsPublicService {
  constructor(private readonly prisma: PrismaService) {}

  private visibleLeaderboardWhere(): Prisma.LiveStreamLeaderboardWhereInput {
    return {
      status: { in: [LiveStreamLeaderboardStatus.ACTIVE, LiveStreamLeaderboardStatus.FINISHED] },
      AND: [
        {
          OR: [
            {
              status: LiveStreamLeaderboardStatus.ACTIVE,
              startedAt: { lte: DateTime.now().toJSDate() },
              endedAt: { gt: DateTime.now().toJSDate() },
            },
            { status: LiveStreamLeaderboardStatus.FINISHED, endedAt: { lte: DateTime.now().toJSDate() } },
          ],
        },
        {
          OR: [
            { creatorId: null },
            {
              creator: {
                roles: { has: UserRole.CREATOR },
                isApproved: true,
                isDeleted: false,
                settings: { maintanceMode: false },
              },
            },
          ],
        },
      ],
    };
  }

  public async findAllLiveStreamsLeaderboards(
    query: FindLiveStreamsLeaderboardsPublicQuery,
  ): Promise<PaginatedResponseShape<LiveStreamLeaderboardPublicResponse>> {
    const search: Prisma.LiveStreamLeaderboardWhereInput[] = [
      { name: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } },
    ];

    const where: Prisma.LiveStreamLeaderboardWhereInput = {
      OR: query.search ? search : Prisma.skip,
      isPaused: query.isPaused ?? Prisma.skip,
      isPrimary: query.isPrimary ?? Prisma.skip,
      period: { in: query.periods ?? Prisma.skip },
      status: { in: query.statuses ?? [LiveStreamLeaderboardStatus.ACTIVE, LiveStreamLeaderboardStatus.FINISHED] },
      startedAt: { gte: query.startedAtGte ?? Prisma.skip, lte: query.startedAtLte ?? Prisma.skip },
      endedAt: { gte: query.endedAtGte ?? Prisma.skip, lte: query.endedAtLte ?? Prisma.skip },
      creatorId: {
        in: query.creatorIds ?? Prisma.skip,
        not: typeof query.isGlobal === 'boolean' && !query.isGlobal ? null : Prisma.skip,
        equals: typeof query.isGlobal === 'boolean' && query.isGlobal ? null : Prisma.skip,
      },
      AND: this.visibleLeaderboardWhere().AND,
    };

    const order: Record<
      FindLiveStreamsLeaderboardsPublicQuerySort,
      Prisma.LiveStreamLeaderboardOrderByWithRelationInput
    > = {
      [FindLiveStreamsLeaderboardsPublicQuerySort.IS_PRIMARY]: { isPrimary: query.sortOrder },
      [FindLiveStreamsLeaderboardsPublicQuerySort.SUMMARY_CASH]: { positionsSummaryCash: query.sortOrder },
      [FindLiveStreamsLeaderboardsPublicQuerySort.STARTED_AT]: { startedAt: query.sortOrder },
      [FindLiveStreamsLeaderboardsPublicQuerySort.CREATED_AT]: { createdAt: query.sortOrder },
      [FindLiveStreamsLeaderboardsPublicQuerySort.NAME]: { name: query.sortOrder },
    };

    return await this.prisma.$.liveStreamLeaderboard.findManyWithCount(
      { skip: query.skip, take: query.take },
      {
        where: where,
        orderBy: order[query.sort],
        select: LiveStreamLeaderboardPublicResponse.prismaSelect(),
      },
    );
  }

  public async findLiveStreamsLeaderboardById(leaderboardId: string): Promise<LiveStreamLeaderboardPublicResponse> {
    const leaderboard = await this.prisma.$.liveStreamLeaderboard.findFirst({
      where: { id: leaderboardId, ...this.visibleLeaderboardWhere() },
      select: LiveStreamLeaderboardPublicResponse.prismaSelect(),
    });

    if (!leaderboard) {
      throw new BadRequestException({ code: 'LEADERBOARD_NOT_FOUND' });
    }

    return leaderboard;
  }

  public async findLiveStreamsLeaderboardPrizes(
    leaderboardId: string,
    query: FindLiveStreamsLeaderboardsPrizesPublicQuery,
  ): Promise<LiveStreamLeaderboardPrizePublicResponse[]> {
    const where: Prisma.LiveStreamLeaderboardPrizeWhereInput = {
      leaderboardId: leaderboardId,
      leaderboard: this.visibleLeaderboardWhere(),
    };

    const order: Record<
      FindLiveStreamsLeaderboardsPrizesPublicQuerySort,
      Prisma.LiveStreamLeaderboardPrizeOrderByWithRelationInput
    > = {
      [FindLeaderboardsPrizesPublicQuerySort.ORDER]: { order: query.sortOrder },
      [FindLeaderboardsPrizesPublicQuerySort.CASH]: { cash: query.sortOrder },
    };

    return await this.prisma.$.liveStreamLeaderboardPrize.findMany({
      where: where,
      orderBy: order[query.sort],
      select: LiveStreamLeaderboardPrizePublicResponse.prismaSelect(),
    });
  }

  public async findLiveStreamsLeaderboardRecords(
    leaderboardId: string,
    query: FindLiveStreamsLeaderboardsRecordsPublicQuery,
  ): Promise<PaginatedResponseShape<LiveStreamLeaderboardRecordPublicResponse>> {
    const leaderboard = await this.prisma.$.liveStreamLeaderboard.findFirst({
      where: { id: leaderboardId, ...this.visibleLeaderboardWhere() },
      select: { id: true, maskUsernames: true },
    });

    if (!leaderboard) {
      throw new BadRequestException({ code: 'LEADERBOARD_NOT_FOUND' });
    }
    const search: Prisma.LiveStreamLeaderboardRecordWhereInput[] = [
      { user: { username: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } } },
    ];

    const where: Prisma.LiveStreamLeaderboardRecordWhereInput = {
      leaderboardId: leaderboardId,
      leaderboard: this.visibleLeaderboardWhere(),
      OR: query.search ? search : Prisma.skip,
    };

    const order: Record<
      FindLiveStreamsLeaderboardsRecordsPublicQuerySort,
      Prisma.LiveStreamLeaderboardRecordOrderByWithRelationInput
    > = {
      [FindLiveStreamsLeaderboardsRecordsPublicQuerySort.ORDER]: { order: query.sortOrder },
      [FindLiveStreamsLeaderboardsRecordsPublicQuerySort.CASH]: { prize: { cash: query.sortOrder } },
      [FindLiveStreamsLeaderboardsRecordsPublicQuerySort.POINTS]: { points: query.sortOrder },
      [FindLiveStreamsLeaderboardsRecordsPublicQuerySort.USERNAME]: { user: { username: query.sortOrder } },
    };

    return await this.prisma.$.liveStreamLeaderboardRecord.findManyWithCount(
      { skip: query.skip, take: query.take },
      {
        where: where,
        orderBy: order[query.sort],
        select: LiveStreamLeaderboardRecordPublicResponse.prismaSelect(),
      },
    );
  }

  public async findLiveStreamsLeaderboardRecordByOrder(
    leaderboardId: string,
    order: number,
  ): Promise<LiveStreamLeaderboardRecordPublicResponse> {
    const record = await this.prisma.$.liveStreamLeaderboardRecord.findFirst({
      where: { order, leaderboardId, leaderboard: this.visibleLeaderboardWhere() },
      select: LiveStreamLeaderboardRecordPublicResponse.prismaSelect(),
    });

    if (!record) {
      throw new BadRequestException({ code: 'LEADERBOARD_RECORD_NOT_FOUND' });
    }

    return record;
  }

  public async getLiveStreamsLeaderboardsDashboard(): Promise<LeaderboardDashboardResponse> {
    const streamerLeaderboardWhere = {
      creatorId: { not: null },
      creator: {
        roles: { has: UserRole.CREATOR },
        isApproved: true,
        isDeleted: false,
        settings: { maintanceMode: false },
      },
      status: LiveStreamLeaderboardStatus.ACTIVE,
      startedAt: { lte: DateTime.now().toJSDate() },
      endedAt: { gt: DateTime.now().toJSDate() },
    };

    const [activeLeaderboardsCount, totalPrizePointsAggregate, distinctPlayers, distinctStreamers] = await Promise.all([
      this.prisma.$.liveStreamLeaderboard.count({ where: streamerLeaderboardWhere }),
      this.prisma.$.liveStreamLeaderboard.aggregate({
        where: streamerLeaderboardWhere,
        _sum: { positionsSummaryCash: true },
      }),
      this.prisma.$.liveStreamLeaderboardRecord.groupBy({
        by: ['userId'],
        where: {
          userId: { not: null },
          leaderboard: streamerLeaderboardWhere,
        },
      }),
      this.prisma.$.liveStreamLeaderboard.groupBy({
        by: ['creatorId'],
        where: streamerLeaderboardWhere,
      }),
    ]);

    return {
      activeLeaderboardsCount,
      totalPrizePoints: new Decimal(totalPrizePointsAggregate._sum.positionsSummaryCash ?? 0),
      distinctPlayersCount: distinctPlayers.length,
      distinctStreamersCount: distinctStreamers.length,
    };
  }
}
