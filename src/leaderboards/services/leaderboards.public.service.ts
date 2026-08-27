import { BadRequestException, Injectable } from '@nestjs/common';
import { DateTime } from 'luxon';
import { PrismaService } from '../../../libs/common/src';
import { LeaderboardStatus, Prisma, UserRole } from '../../../libs/common/src/prisma/.generated/client';
import { Decimal } from '../../../libs/common/src/prisma/.generated/internal/prismaNamespace';
import { PaginatedResponseShape } from '../../../libs/common/src/shared/dto/response/paginated.response';
import { FindLeaderboardsPlatformsPublicQuery } from '../dto/requests/query/find-leaderboards-platforms.public.query';
import {
  FindLeaderboardsPrizesPublicQuery,
  FindLeaderboardsPrizesPublicQuerySort,
} from '../dto/requests/query/find-leaderboards-prizes.public.query';
import {
  FindLeaderboardsRecordsPublicQuery,
  FindLeaderboardsRecordsPublicQuerySort,
} from '../dto/requests/query/find-leaderboards-records.public.query';
import { FindLeaderboardsTopsPublicQuery } from '../dto/requests/query/find-leaderboards-tops.public.query';
import {
  FindLeaderboardsPublicQuery,
  FindLeaderboardsPublicQuerySort,
} from '../dto/requests/query/find-leaderboards.public.query';
import { LeaderboardPrizePublicResponse } from '../dto/responses/leaderboard-prize.public.response';
import { LeaderboardProviderUserResponse } from '../dto/responses/leaderboard-provider.public.response';
import { LeaderboardRecordPublicResponse } from '../dto/responses/leaderboard-record.public.response';
import { LeaderboardTopPlayerPublicResponse } from '../dto/responses/leaderboard-top-player.public.response';
import { LeaderboardPublicResponse } from '../dto/responses/leaderboard.public.response';
import { LeaderboardDashboardResponse } from '../dto/responses/leaderboard-dashboard.response';

@Injectable()
export class LeaderboardsPublicService {
  constructor(private readonly prisma: PrismaService) {}

  private maskUsername(username: string | null): string | null {
    return username ? username.slice(0, 3) + '*'.repeat(Math.max(0, username.length - 3)) : null;
  }

  private visibleLeaderboardWhere(): Prisma.LeaderboardWhereInput {
    return {
      status: { in: [LeaderboardStatus.ACTIVE, LeaderboardStatus.FINISHED] },
      provider: { isDisabled: false },
      creator: {
        roles: { has: UserRole.CREATOR },
        isApproved: true,
        isDeleted: false,
        settings: { maintanceMode: false },
      },
      OR: [
        {
          status: LeaderboardStatus.ACTIVE,
          startedAt: { lte: DateTime.now().toJSDate() },
          endedAt: { gt: DateTime.now().toJSDate() },
        },
        { status: LeaderboardStatus.FINISHED, endedAt: { lte: DateTime.now().toJSDate() } },
      ],
    };
  }

  public async getLeaderboardsPlatforms(
    query: FindLeaderboardsPlatformsPublicQuery,
  ): Promise<LeaderboardProviderUserResponse[]> {
    return await this.prisma.$.leaderboard.findMany({
      distinct: 'providerId',
      select: LeaderboardProviderUserResponse.prismaSelect(),
      where: { ...this.visibleLeaderboardWhere(), creatorId: { in: query.creatorIds ?? Prisma.skip } },
    });
  }

  public async findLeaderboards(
    query: FindLeaderboardsPublicQuery,
  ): Promise<PaginatedResponseShape<LeaderboardPublicResponse>> {
    const search: Prisma.LeaderboardWhereInput[] = [
      { name: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } },
    ];

    const where: Prisma.LeaderboardWhereInput = {
      OR: query.search ? search : Prisma.skip,
      period: { in: query.periods ?? Prisma.skip },
      status: { in: query.statuses ?? [LeaderboardStatus.ACTIVE, LeaderboardStatus.FINISHED] },
      creatorId: { in: query.creatorIds ?? Prisma.skip },
      providerId: { in: query.casinos ?? Prisma.skip },
      provider: { isDisabled: false },
      creator: {
        roles: { has: UserRole.CREATOR },
        isApproved: true,
        isDeleted: false,
        settings: { maintanceMode: false },
      },
      AND: [
        {
          OR: [
            { startedAt: { gte: query.fromDate ?? Prisma.skip, lte: query.toDate ?? Prisma.skip } },
            { endedAt: { gte: query.fromDate ?? Prisma.skip, lte: query.toDate ?? Prisma.skip } },
            { startedAt: { gte: query.fromDate ?? Prisma.skip }, endedAt: { lte: query.toDate ?? Prisma.skip } },
            { startedAt: { lte: query.fromDate ?? Prisma.skip }, endedAt: { gte: query.toDate ?? Prisma.skip } },
          ],
        },
        {
          OR: [
            {
              status: LeaderboardStatus.ACTIVE,
              startedAt: { lte: DateTime.now().toJSDate() },
              endedAt: { gt: DateTime.now().toJSDate() },
            },
            { status: LeaderboardStatus.FINISHED, endedAt: { lte: DateTime.now().toJSDate() } },
          ],
        },
      ],
    };

    const order: Record<FindLeaderboardsPublicQuerySort, Prisma.LeaderboardOrderByWithRelationInput> = {
      [FindLeaderboardsPublicQuerySort.SUMMARY_CASH]: { positionsSummaryCash: query.sortOrder },
      [FindLeaderboardsPublicQuerySort.SUMMARY_POINTS]: { positionsSummaryPoints: query.sortOrder },
      [FindLeaderboardsPublicQuerySort.POSITIONS_COUNT]: { positionsTotalCount: query.sortOrder },
      [FindLeaderboardsPublicQuerySort.STARTED_AT]: { startedAt: query.sortOrder },
      [FindLeaderboardsPublicQuerySort.CREATED_AT]: { createdAt: query.sortOrder },
      [FindLeaderboardsPublicQuerySort.NAME]: { name: query.sortOrder },
    };

    return await this.prisma.$.leaderboard.findManyWithCount(
      { skip: query.skip, take: query.take },
      {
        where: where,
        orderBy: order[query.sort],
        select: LeaderboardPublicResponse.prismaSelect(),
      },
    );
  }

  public async findLeaderboardById(leaderboardId: string): Promise<LeaderboardPublicResponse> {
    const leaderboard = await this.prisma.$.leaderboard.findFirst({
      where: { id: leaderboardId, ...this.visibleLeaderboardWhere() },
      select: LeaderboardPublicResponse.prismaSelect(),
    });

    if (!leaderboard) {
      throw new BadRequestException({ code: 'LEADERBOARD_NOT_FOUND' });
    }

    return leaderboard;
  }

  public async findLeaderboardPrizes(
    leaderboardId: string,
    query: FindLeaderboardsPrizesPublicQuery,
  ): Promise<LeaderboardPrizePublicResponse[]> {
    const where: Prisma.LeaderboardPrizeWhereInput = {
      leaderboardId: leaderboardId,
      leaderboard: this.visibleLeaderboardWhere(),
    };

    const order: Record<FindLeaderboardsPrizesPublicQuerySort, Prisma.LeaderboardPrizeOrderByWithRelationInput> = {
      [FindLeaderboardsPrizesPublicQuerySort.ORDER]: { order: query.sortOrder },
      [FindLeaderboardsPrizesPublicQuerySort.POINTS]: { points: query.sortOrder },
      [FindLeaderboardsPrizesPublicQuerySort.CASH]: { cash: query.sortOrder },
    };

    return await this.prisma.$.leaderboardPrize.findMany({
      where: where,
      orderBy: order[query.sort],
      select: LeaderboardPrizePublicResponse.prismaSelect(),
    });
  }

  public async findLeaderboardRecords(
    leaderboardId: string,
    query: FindLeaderboardsRecordsPublicQuery,
  ): Promise<PaginatedResponseShape<LeaderboardRecordPublicResponse>> {
    const leaderboard = await this.prisma.$.leaderboard.findFirst({
      select: { id: true, maskUsernames: true },
      where: { id: leaderboardId, ...this.visibleLeaderboardWhere() },
    });

    if (!leaderboard) {
      throw new BadRequestException({ code: 'LEADERBOARD_NOT_FOUND' });
    }
    const search: Prisma.LeaderboardRecordWhereInput[] = [
      { casinoUsername: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } },
    ];

    const where: Prisma.LeaderboardRecordWhereInput = {
      leaderboardId: leaderboardId,
      OR: query.search ? search : Prisma.skip,
    };

    const order: Record<FindLeaderboardsRecordsPublicQuerySort, Prisma.LeaderboardRecordOrderByWithRelationInput> = {
      [FindLeaderboardsRecordsPublicQuerySort.ORDER]: { order: query.sortOrder },
      [FindLeaderboardsRecordsPublicQuerySort.POINTS]: { prize: { points: query.sortOrder } },
      [FindLeaderboardsRecordsPublicQuerySort.CASH]: { prize: { cash: query.sortOrder } },
      [FindLeaderboardsRecordsPublicQuerySort.WAGERED]: { wagered: query.sortOrder },
      [FindLeaderboardsRecordsPublicQuerySort.CASINO_USERNAME]: { casinoUsername: query.sortOrder },
    };

    const result = await this.prisma.$.leaderboardRecord.findManyWithCount(
      { skip: query.skip, take: query.take },
      {
        where: where,
        orderBy: order[query.sort],
        select: LeaderboardRecordPublicResponse.prismaSelect(),
      },
    );

    if (!leaderboard.maskUsernames) {
      return result;
    }

    return {
      total: result.total,
      data: result.data.map((record) => ({
        ...record,
        casinoUsername: this.maskUsername(record.casinoUsername),
        referral: record.referral
          ? { ...record.referral, casinoUsername: this.maskUsername(record.referral.casinoUsername) }
          : null,
      })),
    };
  }

  public async findLeaderboardRecordByOrder(
    leaderboardId: string,
    order: number,
  ): Promise<LeaderboardRecordPublicResponse> {
    const record = await this.prisma.$.leaderboardRecord.findFirst({
      where: { order, leaderboardId, leaderboard: this.visibleLeaderboardWhere() },
      select: LeaderboardRecordPublicResponse.prismaSelect(),
    });

    if (!record) {
      throw new BadRequestException({ code: 'LEADERBOARD_RECORD_NOT_FOUND' });
    }

    const leaderboard = await this.prisma.$.leaderboard.findFirst({
      select: { id: true, maskUsernames: true },
      where: { id: leaderboardId, ...this.visibleLeaderboardWhere() },
    });

    if (!leaderboard) {
      throw new BadRequestException({ code: 'LEADERBOARD_NOT_FOUND' });
    }

    return leaderboard.maskUsernames
      ? {
          ...record,
          casinoUsername: this.maskUsername(record.casinoUsername),
          referral: record.referral
            ? { ...record.referral, casinoUsername: this.maskUsername(record.referral.casinoUsername) }
            : null,
        }
      : record;
  }

  public async findProviderTopPlayers(
    query: FindLeaderboardsTopsPublicQuery,
  ): Promise<PaginatedResponseShape<LeaderboardTopPlayerPublicResponse>> {
    const where: Prisma.LeaderboardRecordWhereInput = {
      createdAt: { gte: query.fromDate ?? Prisma.skip, lte: query.toDate ?? Prisma.skip },
      providerId: { in: query.providerIds ?? Prisma.skip },
      leaderboard: { ...this.visibleLeaderboardWhere(), creatorId: { in: query.creatorIds ?? Prisma.skip } },
    };

    const [records, total] = await Promise.all([
      this.prisma.$.leaderboardRecord.groupBy({
        by: ['casinoUsername'],
        orderBy: { _sum: { wagered: Prisma.SortOrder.desc } },
        _sum: { wagered: true },
        skip: query.skip,
        take: query.take,
        where: where,
      }),
      this.prisma.$.leaderboardRecord.findMany({
        distinct: ['casinoUsername'],
        select: { order: true },
        where: where,
      }),
    ]);

    const data = records.map<LeaderboardTopPlayerPublicResponse>((record, index) => ({
      order: query.skip + index + 1,
      casinoUsername: this.maskUsername(record.casinoUsername),
      wagered: new Decimal(record._sum.wagered ?? 0),
    }));

    return { data, total: total.length };
  }

  public async getLeaderboardsDashboard(): Promise<LeaderboardDashboardResponse> {
    const leaderboardWhere = {
      creator: {
        roles: { has: UserRole.CREATOR },
        isApproved: true,
        isDeleted: false,
        settings: { maintanceMode: false },
      },
      status: LeaderboardStatus.ACTIVE,
      startedAt: { lte: DateTime.now().toJSDate() },
      endedAt: { gt: DateTime.now().toJSDate() },
    };

    const [activeLeaderboardsCount, totalPrizePointsAggregate, distinctPlayers, distinctStreamers] = await Promise.all([
      this.prisma.$.leaderboard.count({ where: leaderboardWhere }),
      this.prisma.$.leaderboard.aggregate({
        where: leaderboardWhere,
        _sum: { positionsSummaryCash: true },
      }),
      this.prisma.$.leaderboardRecord.groupBy({
        by: ['casinoUsername'],
        where: {
          casinoUsername: { not: null },
          leaderboard: leaderboardWhere,
        },
      }),
      this.prisma.$.leaderboard.groupBy({
        by: ['creatorId'],
        where: leaderboardWhere,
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
