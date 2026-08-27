import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../../../libs/common/src';
import {
  LeaderboardStatus,
  Prisma,
  SubscriptionReferralStatus,
} from '../../../libs/common/src/prisma/.generated/client';
import { Decimal } from '../../../libs/common/src/prisma/.generated/internal/prismaNamespace';
import { LeaderboardMetadataUserResponse } from '../dto/responses/leaderboard-metadata.user.response';
import { LeaderboardPrizePublicResponse } from '../dto/responses/leaderboard-prize.public.response';
import { PaginatedQuery } from '@app/common/shared/dto/requests/query/paginated.query';
import { PaginatedResponseShape } from '@app/common/shared/dto/response/paginated.response';
import { LeaderboardActiveProgressUserResponse } from '../dto/responses/leaderboard-active-progress.user.response';

@Injectable()
export class LeaderboardsUserService {
  constructor(private readonly prisma: PrismaService) {}

  public async findLeaderboardMetadata(
    userId: string,
    leaderboardId: string,
  ): Promise<LeaderboardMetadataUserResponse> {
    const leaderboard = await this.prisma.$.leaderboard.findFirst({
      where: { id: leaderboardId },
      select: { id: true, providerId: true, creatorId: true, startedAt: true, endedAt: true },
    });

    if (!leaderboard) {
      throw new BadRequestException({ code: 'LEADERBOARD_NOT_FOUND' });
    }

    const excludes = await this.prisma.$.leaderboardExclude.findMany({
      select: { casinoUsername: true },
      where: {
        creatorId: leaderboard.creatorId,
        providerId: leaderboard.providerId,
        OR: [{ leaderboardId: leaderboard.id }, { leaderboardId: null }],
      },
    });

    const [referral, records] = await Promise.all([
      this.prisma.$.subscriptionReferral.findFirst({
        select: { id: true, casinoUsername: true },
        where: {
          providerId: leaderboard.providerId,
          status: SubscriptionReferralStatus.APPROVED,
          subscription: { subscriberId: userId, subscribedToId: leaderboard.creatorId },
        },
      }),
      this.prisma.$.casinoWager.groupBy({
        _sum: { wagered: true },

        by: ['providerId', 'casinoUsername'],
        orderBy: { _sum: { wagered: Prisma.SortOrder.desc } },

        where: {
          creatorId: leaderboard.creatorId,
          providerId: leaderboard.providerId,
          createdAt: { gte: leaderboard.startedAt, lte: leaderboard.endedAt },
          NOT: { OR: excludes.map((ref) => ({ casinoUsername: ref.casinoUsername })) },
        },
      }),
    ]);

    const position = records.find((record) => record.casinoUsername === referral?.casinoUsername);
    const order = records.findIndex((record) => record.casinoUsername === referral?.casinoUsername);

    const prize = await this.prisma.$.leaderboardPrize.findFirst({
      where: { leaderboardId: leaderboard.id, order: order + 1 },
      select: LeaderboardPrizePublicResponse.prismaSelect(),
    });

    return { order: order + 1, wagered: new Decimal(position?._sum?.wagered ?? 0), prize };
  }

  public async findActiveLeaderboardsProgress(
    userId: string,
    query: PaginatedQuery,
  ): Promise<PaginatedResponseShape<LeaderboardActiveProgressUserResponse>> {
    const referrals = await this.prisma.$.subscriptionReferral.findMany({
      where: {
        status: SubscriptionReferralStatus.APPROVED,
        subscription: { subscriberId: userId },
      },
      select: {
        casinoUsername: true,
        providerId: true,
        subscription: { select: { subscribedToId: true } },
      },
    });

    if (!referrals.length) {
      return { data: [], total: 0 };
    }

    const { data: leaderboards, total } = await this.prisma.$.leaderboard.findManyWithCount(
      { skip: query.skip, take: query.take },
      {
        where: {
          status: LeaderboardStatus.ACTIVE,
          OR: referrals.map((referral) => ({
            creatorId: referral.subscription.subscribedToId,
            providerId: referral.providerId,
            records: { some: { casinoUsername: referral.casinoUsername } },
          })),
        },
        select: LeaderboardActiveProgressUserResponse.prismaSelect(),
        orderBy: { startedAt: Prisma.SortOrder.desc },
      },
    );

    if (!leaderboards.length) {
      return { data: [], total };
    }

    const recordConditions = leaderboards.flatMap((leaderboard) => {
      const referral = referrals.find(
        (item) =>
          item.providerId === leaderboard.provider.id && item.subscription.subscribedToId === leaderboard.creatorId,
      );

      return referral ? [{ leaderboardId: leaderboard.id, casinoUsername: referral.casinoUsername }] : [];
    });

    const userRecords = recordConditions.length
      ? await this.prisma.$.leaderboardRecord.findMany({
          select: { leaderboardId: true, order: true, wagered: true, wageredPrevious: true },
          where: { OR: recordConditions },
        })
      : [];

    const aboveConditions = userRecords
      .filter((record) => record.order > 1)
      .map((record) => ({
        leaderboardId: record.leaderboardId,
        order: record.order - 1,
      }));

    const aboveRecords = aboveConditions.length
      ? await this.prisma.$.leaderboardRecord.findMany({
          select: { leaderboardId: true, wagered: true },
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
          wageredBaseline: new Decimal(userRecord.wageredPrevious),
          wageredCurrent: new Decimal(userRecord.wagered),
          wageredRequired: aboveRecord ? Decimal.max(new Decimal(aboveRecord.wagered).plus(1), 0) : new Decimal(0),
        },
      };
    });

    return { data: results.flatMap((item) => item ?? []), total };
  }
}
