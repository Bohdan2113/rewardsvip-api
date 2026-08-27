import { BadRequestException, Injectable } from '@nestjs/common';
import { DateTime, Interval } from 'luxon';
import { PrismaService } from '../../../libs/common/src';
import {
  ChallengeStatus,
  ChallengeType,
  Prisma,
  RaffleStatus,
  TransactionType,
  UserRole,
  WalletType,
} from '../../../libs/common/src/prisma/.generated/client';
import { Decimal } from '../../../libs/common/src/prisma/.generated/internal/prismaNamespace';
import { FindChartsAdminQuery } from '../dto/requests/query/find-charts.admin.query';
import { FindStatisticsAdminQuery } from '../dto/requests/query/find-statistics.admin.query';
import { DashboardChartCreatorResponse } from '../dto/responses/dashboard-chart.creator.response';
import { DashboardStatisticAdminResponse } from '../dto/responses/dashboard-statistic.admin.response';

@Injectable()
export class DashboardsAdminService {
  constructor(private readonly prisma: PrismaService) {}

  public async findAllStatistics(query: FindStatisticsAdminQuery): Promise<DashboardStatisticAdminResponse> {
    const [
      creatorsCount,
      onlineCount,
      onlineAdminCount,
      walletsBalancesTotal,
      subscriptionsCount,
      subscriptionsMonthlyCount,
      earnsTotal,
      earnsMonthlyTotal,
      wagersTotal,
      wagersMonthlyTotal,
      lootboxesCount,
      lootboxesMonthlyCount,
      watchTimeTotal,
      watchTimeMonthlyTotal,
      liveStreamsWatchTimeTotal,
      liveStreamsWatchTimeMonthlyTotal,
      liveStreamsWatchPointsTotal,
      liveStreamsWatchPointsMonthlyTotal,
      achievementsCount,
      achievementsMonthlyCount,
      leaderboardsCount,
      leaderboardsMonthlyCount,
      leaderboardsActiveCount,
      leaderboardsCompletedCount,
      leaderboardsPlatformsCount,
      challengesCount,
      challengesMonthlyCount,
      challengesActiveCount,
      challengesPendingCount,
      challengesPendingTokens,
      challengesCompletedCount,
      challengesWagersCount,
      challengesWagersMonthlyCount,
      challengesWagersActiveCount,
      challengesWagersPendingCount,
      challengesWagersPendingTokens,
      challengesWagersCompletedCount,
      rafflesCount,
      rafflesMonthlyCount,
      rafflesActiveCount,
      rafflesCompletedCount,
    ] = await Promise.all([
      this.prisma.$.user.aggregate({
        _count: { _all: true },
        where: {
          roles: { has: UserRole.CREATOR },
          createdAt: { gte: query.fromDate ?? Prisma.skip, lte: query.toDate ?? Prisma.skip },
        },
      }),
      this.prisma.$.user.aggregate({
        _count: { _all: true },
        where: {
          isOnline: true,
          subscriptions: { some: { subscribedToId: { in: query.creatorIds ?? Prisma.skip } } },
          createdAt: { gte: query.fromDate ?? Prisma.skip, lte: query.toDate ?? Prisma.skip },
        },
      }),
      this.prisma.$.user.aggregate({
        _count: { _all: true },
        where: {
          isOnline: true,
          roles: { has: UserRole.ADMIN },
          createdAt: { gte: query.fromDate ?? Prisma.skip, lte: query.toDate ?? Prisma.skip },
        },
      }),
      this.prisma.$.wallet.aggregate({
        _sum: { balance: true },
        where: {
          store: { ownerId: { in: query.creatorIds ?? Prisma.skip } },
          createdAt: { gte: query.fromDate ?? Prisma.skip, lte: query.toDate ?? Prisma.skip },
        },
      }),
      this.prisma.$.subscription.aggregate({
        _count: { _all: true },
        where: {
          subscribedToId: { in: query.creatorIds ?? Prisma.skip },
          createdAt: { gte: query.fromDate ?? Prisma.skip, lte: query.toDate ?? Prisma.skip },
        },
      }),
      this.prisma.$.subscription.aggregate({
        _count: { _all: true },
        where: {
          subscribedToId: { in: query.creatorIds ?? Prisma.skip },
          createdAt: { gte: DateTime.now().minus({ months: 1 }).toJSDate() },
        },
      }),
      this.prisma.$.transaction.aggregate({
        _sum: { amount: true },
        where: {
          wallet: { type: WalletType.STREAMER, store: { ownerId: { in: query.creatorIds ?? Prisma.skip } } },
          createdAt: { gte: query.fromDate ?? Prisma.skip, lte: query.toDate ?? Prisma.skip },
        },
      }),
      this.prisma.$.transaction.aggregate({
        _sum: { amount: true },
        where: {
          wallet: { type: WalletType.STREAMER, store: { ownerId: { in: query.creatorIds ?? Prisma.skip } } },
          createdAt: { gte: DateTime.now().minus({ months: 1 }).toJSDate() },
        },
      }),
      this.prisma.$.transaction.aggregate({
        _sum: { amount: true },
        where: {
          wallet: { type: WalletType.WAGER, store: { ownerId: { in: query.creatorIds ?? Prisma.skip } } },
          createdAt: { gte: query.fromDate ?? Prisma.skip, lte: query.toDate ?? Prisma.skip },
        },
      }),
      this.prisma.$.transaction.aggregate({
        _sum: { amount: true },
        where: {
          wallet: { type: WalletType.WAGER, store: { ownerId: { in: query.creatorIds ?? Prisma.skip } } },
          createdAt: { gte: DateTime.now().minus({ months: 1 }).toJSDate() },
        },
      }),
      this.prisma.$.lootbox.aggregate({
        _count: { _all: true },
        where: {
          userId: { in: query.creatorIds ?? Prisma.skip },
          createdAt: { gte: query.fromDate ?? Prisma.skip, lte: query.toDate ?? Prisma.skip },
        },
      }),
      this.prisma.$.lootbox.aggregate({
        _count: { _all: true },
        where: {
          userId: { in: query.creatorIds ?? Prisma.skip },
          createdAt: { gte: DateTime.now().minus({ months: 1 }).toJSDate() },
        },
      }),
      this.prisma.$.transaction.aggregate({
        _sum: { amount: true },
        where: {
          type: TransactionType.CREDIT,
          wallet: { type: WalletType.TIME_BASED, store: { ownerId: { in: query.creatorIds ?? Prisma.skip } } },
          createdAt: { gte: query.fromDate ?? Prisma.skip, lte: query.toDate ?? Prisma.skip },
        },
      }),
      this.prisma.$.transaction.aggregate({
        _sum: { amount: true },
        where: {
          type: TransactionType.CREDIT,
          wallet: { type: WalletType.TIME_BASED, store: { ownerId: { in: query.creatorIds ?? Prisma.skip } } },
          createdAt: { gte: DateTime.now().minus({ months: 1 }).toJSDate() },
        },
      }),
      this.prisma.$.liveStreamWatch.aggregate({
        _sum: { duration: true },
        where: {
          liveStream: { creatorId: { in: query.creatorIds ?? Prisma.skip } },
          createdAt: { gte: query.fromDate ?? Prisma.skip, lte: query.toDate ?? Prisma.skip },
        },
      }),
      this.prisma.$.liveStreamWatch.aggregate({
        _sum: { duration: true },
        where: {
          liveStream: { creatorId: { in: query.creatorIds ?? Prisma.skip } },
          createdAt: { gte: DateTime.now().minus({ months: 1 }).toJSDate() },
        },
      }),
      this.prisma.$.liveStreamWatch.aggregate({
        _sum: { points: true },
        where: {
          liveStream: { creatorId: { in: query.creatorIds ?? Prisma.skip } },
          createdAt: { gte: query.fromDate ?? Prisma.skip, lte: query.toDate ?? Prisma.skip },
        },
      }),
      this.prisma.$.liveStreamWatch.aggregate({
        _sum: { points: true },
        where: {
          liveStream: { creatorId: { in: query.creatorIds ?? Prisma.skip } },
          createdAt: { gte: DateTime.now().minus({ months: 1 }).toJSDate() },
        },
      }),
      this.prisma.$.userAchievement.aggregate({
        _count: { _all: true },
        where: {
          achievement: { creatorId: { in: query.creatorIds ?? Prisma.skip } },
          createdAt: { gte: query.fromDate ?? Prisma.skip, lte: query.toDate ?? Prisma.skip },
        },
      }),
      this.prisma.$.userAchievement.aggregate({
        _count: { _all: true },
        where: {
          achievement: { creatorId: { in: query.creatorIds ?? Prisma.skip } },
          createdAt: { gte: DateTime.now().minus({ months: 1 }).toJSDate() },
        },
      }),
      this.prisma.$.leaderboard.aggregate({
        _count: { _all: true },
        where: {
          creatorId: { in: query.creatorIds ?? Prisma.skip },
          createdAt: { gte: query.fromDate ?? Prisma.skip, lte: query.toDate ?? Prisma.skip },
        },
      }),
      this.prisma.$.leaderboard.aggregate({
        _count: { _all: true },
        where: {
          creatorId: { in: query.creatorIds ?? Prisma.skip },
          createdAt: { gte: DateTime.now().minus({ months: 1 }).toJSDate() },
        },
      }),
      this.prisma.$.leaderboard.aggregate({
        _count: { _all: true },
        where: {
          creatorId: { in: query.creatorIds ?? Prisma.skip },
          startedAt: { lte: DateTime.now().toJSDate() },
          createdAt: { gte: query.fromDate ?? Prisma.skip, lte: query.toDate ?? Prisma.skip },
        },
      }),
      this.prisma.$.leaderboard.aggregate({
        _count: { _all: true },
        where: {
          creatorId: { in: query.creatorIds ?? Prisma.skip },
          endedAt: { lte: DateTime.now().toJSDate() },
          createdAt: { gte: query.fromDate ?? Prisma.skip, lte: query.toDate ?? Prisma.skip },
        },
      }),
      this.prisma.$.casinoProvider.count({
        where: {
          leaderboards: {
            some: {
              creatorId: { in: query.creatorIds ?? Prisma.skip },
              createdAt: { gte: query.fromDate ?? Prisma.skip, lte: query.toDate ?? Prisma.skip },
            },
          },
        },
      }),
      this.prisma.$.storeChallenge.aggregate({
        _count: { _all: true },
        where: {
          challengeTemplate: { type: { not: ChallengeType.WAGER } },
          store: { ownerId: { in: query.creatorIds ?? Prisma.skip } },
          createdAt: { gte: query.fromDate ?? Prisma.skip, lte: query.toDate ?? Prisma.skip },
        },
      }),
      this.prisma.$.storeChallenge.aggregate({
        _count: { _all: true },
        where: {
          challengeTemplate: { type: { not: ChallengeType.WAGER } },
          store: { ownerId: { in: query.creatorIds ?? Prisma.skip } },
          createdAt: { gte: DateTime.now().minus({ months: 1 }).toJSDate() },
        },
      }),
      this.prisma.$.storeChallenge.aggregate({
        _count: { _all: true },
        where: {
          challengeTemplate: { type: { not: ChallengeType.WAGER } },
          store: { ownerId: { in: query.creatorIds ?? Prisma.skip } },
          createdAt: { gte: query.fromDate ?? Prisma.skip, lte: query.toDate ?? Prisma.skip },
          userChallenges: {
            some: {
              status: { in: [ChallengeStatus.IN_PROCESS] },
              completedAt: { gte: query.fromDate ?? Prisma.skip, lte: query.toDate ?? Prisma.skip },
            },
          },
        },
      }),
      this.prisma.$.storeChallenge.aggregate({
        _count: { _all: true },
        where: {
          challengeTemplate: { type: { not: ChallengeType.WAGER } },
          store: { ownerId: { in: query.creatorIds ?? Prisma.skip } },
          createdAt: { gte: query.fromDate ?? Prisma.skip, lte: query.toDate ?? Prisma.skip },
          userChallenges: {
            some: {
              status: { in: [ChallengeStatus.CAN_REWARD] },
              completedAt: { gte: query.fromDate ?? Prisma.skip, lte: query.toDate ?? Prisma.skip },
            },
          },
        },
      }),
      this.prisma.$.subscriptionStatistic.aggregate({
        _sum: { challengesPendingTokens: true },
        where: { subscription: { subscribedToId: { in: query.creatorIds ?? Prisma.skip } } },
      }),
      this.prisma.$.storeChallenge.aggregate({
        _count: { _all: true },
        where: {
          challengeTemplate: { type: { not: ChallengeType.WAGER } },
          store: { ownerId: { in: query.creatorIds ?? Prisma.skip } },
          createdAt: { gte: query.fromDate ?? Prisma.skip, lte: query.toDate ?? Prisma.skip },
          userChallenges: {
            some: {
              status: { in: [ChallengeStatus.COMPLETED] },
              completedAt: { gte: query.fromDate ?? Prisma.skip, lte: query.toDate ?? Prisma.skip },
            },
          },
        },
      }),
      this.prisma.$.storeChallenge.aggregate({
        _count: { _all: true },
        where: {
          challengeTemplate: { type: ChallengeType.WAGER },
          store: { ownerId: { in: query.creatorIds ?? Prisma.skip } },
          createdAt: { gte: query.fromDate ?? Prisma.skip, lte: query.toDate ?? Prisma.skip },
        },
      }),
      this.prisma.$.storeChallenge.aggregate({
        _count: { _all: true },
        where: {
          challengeTemplate: { type: ChallengeType.WAGER },
          store: { ownerId: { in: query.creatorIds ?? Prisma.skip } },
          createdAt: { gte: DateTime.now().minus({ months: 1 }).toJSDate() },
        },
      }),
      this.prisma.$.storeChallenge.aggregate({
        _count: { _all: true },
        where: {
          challengeTemplate: { type: ChallengeType.WAGER },
          store: { ownerId: { in: query.creatorIds ?? Prisma.skip } },
          createdAt: { gte: query.fromDate ?? Prisma.skip, lte: query.toDate ?? Prisma.skip },
          userChallenges: {
            some: {
              status: { in: [ChallengeStatus.IN_PROCESS] },
              completedAt: { gte: query.fromDate ?? Prisma.skip, lte: query.toDate ?? Prisma.skip },
            },
          },
        },
      }),
      this.prisma.$.storeChallenge.aggregate({
        _count: { _all: true },
        where: {
          challengeTemplate: { type: ChallengeType.WAGER },
          store: { ownerId: { in: query.creatorIds ?? Prisma.skip } },
          createdAt: { gte: query.fromDate ?? Prisma.skip, lte: query.toDate ?? Prisma.skip },
          userChallenges: {
            some: {
              status: { in: [ChallengeStatus.CAN_REWARD] },
              completedAt: { gte: query.fromDate ?? Prisma.skip, lte: query.toDate ?? Prisma.skip },
            },
          },
        },
      }),
      this.prisma.$.subscriptionStatistic.aggregate({
        _sum: { challengesWagersPendingTokens: true },
        where: { subscription: { subscribedToId: { in: query.creatorIds ?? Prisma.skip } } },
      }),
      this.prisma.$.storeChallenge.aggregate({
        _count: { _all: true },
        where: {
          challengeTemplate: { type: ChallengeType.WAGER },
          store: { ownerId: { in: query.creatorIds ?? Prisma.skip } },
          createdAt: { gte: query.fromDate ?? Prisma.skip, lte: query.toDate ?? Prisma.skip },
          userChallenges: {
            some: {
              status: { in: [ChallengeStatus.COMPLETED] },
              completedAt: { gte: query.fromDate ?? Prisma.skip, lte: query.toDate ?? Prisma.skip },
            },
          },
        },
      }),
      this.prisma.$.storeRaffle.aggregate({
        _count: { _all: true },
        where: {
          store: { ownerId: { in: query.creatorIds ?? Prisma.skip } },
          createdAt: { gte: query.fromDate ?? Prisma.skip, lte: query.toDate ?? Prisma.skip },
        },
      }),
      this.prisma.$.storeRaffle.aggregate({
        _count: { _all: true },
        where: {
          store: { ownerId: { in: query.creatorIds ?? Prisma.skip } },
          createdAt: { gte: DateTime.now().minus({ months: 1 }).toJSDate() },
        },
      }),
      this.prisma.$.storeRaffle.aggregate({
        _count: { _all: true },
        where: {
          store: { ownerId: { in: query.creatorIds ?? Prisma.skip } },
          status: RaffleStatus.ACTIVE,
          createdAt: { gte: query.fromDate ?? Prisma.skip, lte: query.toDate ?? Prisma.skip },
        },
      }),
      this.prisma.$.storeRaffle.aggregate({
        _count: { _all: true },
        where: {
          store: { ownerId: { in: query.creatorIds ?? Prisma.skip } },
          status: RaffleStatus.FINISHED,
          createdAt: { gte: query.fromDate ?? Prisma.skip, lte: query.toDate ?? Prisma.skip },
        },
      }),
    ]);

    return {
      onlinesCount: onlineCount._count._all,
      onlineAdminCount: onlineAdminCount._count._all,
      creatorsCount: creatorsCount._count._all,

      walletsBalancesTotal: new Decimal(walletsBalancesTotal._sum.balance ?? 0),

      subscriptionsCount: subscriptionsCount._count._all,
      subscriptionsMonthlyCount: subscriptionsMonthlyCount._count._all,

      lootboxesCount: lootboxesCount._count._all,
      lootboxesMonthlyCount: lootboxesMonthlyCount._count._all,

      earnsTotal: new Decimal(earnsTotal._sum.amount ?? 0),
      earnsMonthlyTotal: new Decimal(earnsMonthlyTotal._sum.amount ?? 0),

      wagersTotal: new Decimal(wagersTotal._sum.amount ?? 0),
      wagersMonthlyTotal: new Decimal(wagersMonthlyTotal._sum.amount ?? 0),

      watchTimeTotal: new Decimal(watchTimeTotal._sum.amount ?? 0),
      watchTimeMonthlyTotal: new Decimal(watchTimeMonthlyTotal._sum.amount ?? 0),

      liveStreamsWatchTimeTotal: liveStreamsWatchTimeTotal._sum.duration ?? 0,
      liveStreamsWatchTimeMonthlyTotal: liveStreamsWatchTimeMonthlyTotal._sum.duration ?? 0,
      liveStreamsWatchPointsTotal: new Decimal(liveStreamsWatchPointsTotal._sum.points ?? 0),
      liveStreamsWatchPointsMonthlyTotal: new Decimal(liveStreamsWatchPointsMonthlyTotal._sum.points ?? 0),

      achievementsCount: achievementsCount._count._all,
      achievementsMonthlyCount: achievementsMonthlyCount._count._all,

      leaderboardsCount: leaderboardsCount._count._all,
      leaderboardsMonthlyCount: leaderboardsMonthlyCount._count._all,
      leaderboardsActiveCount: leaderboardsActiveCount._count._all,
      leaderboardsCompletedCount: leaderboardsCompletedCount._count._all,
      leaderboardsPlatformsCount: leaderboardsPlatformsCount,

      challengesCount: challengesCount._count._all,
      challengesMonthlyCount: challengesMonthlyCount._count._all,
      challengesActiveCount: challengesActiveCount._count._all,
      challengesPendingCount: challengesPendingCount._count._all,
      challengesPendingTokens: new Decimal(challengesPendingTokens._sum.challengesPendingTokens ?? 0),
      challengesCompletedCount: challengesCompletedCount._count._all,

      challengesWagersCount: challengesWagersCount._count._all,
      challengesWagersMonthlyCount: challengesWagersMonthlyCount._count._all,
      challengesWagersActiveCount: challengesWagersActiveCount._count._all,
      challengesWagersPendingCount: challengesWagersPendingCount._count._all,
      challengesWagersPendingTokens: new Decimal(challengesWagersPendingTokens._sum.challengesWagersPendingTokens ?? 0),
      challengesWagersCompletedCount: challengesWagersCompletedCount._count._all,

      rafflesCount: rafflesCount._count._all,
      rafflesMonthlyCount: rafflesMonthlyCount._count._all,
      rafflesActiveCount: rafflesActiveCount._count._all,
      rafflesCompletedCount: rafflesCompletedCount._count._all,
    };
  }

  public async findAllCharts(query: FindChartsAdminQuery): Promise<DashboardChartCreatorResponse[]> {
    const interval = Interval.fromDateTimes(query.fromDate, query.toDate);

    if (!interval.isValid || interval.toDuration(query.interval).as(query.interval) < 1) {
      throw new BadRequestException({ code: 'INVALID_DATE_INTERVAL' });
    }

    const aggregates = interval.splitBy({ [query.interval]: 1 }).map(async (interval) => {
      const [users, wagers] = await Promise.all([
        this.prisma.$.subscription.aggregate({
          _count: { _all: true },
          where: {
            subscribedToId: { in: query.creatorIds ?? Prisma.skip },
            createdAt: { gte: interval.start!.toJSDate(), lte: interval.end!.toJSDate() },
          },
        }),
        this.prisma.$.casinoWager.aggregate({
          _sum: { wagered: true },
          _count: { _all: true },
          where: {
            creatorId: { in: query.creatorIds ?? Prisma.skip },
            createdAt: { gte: interval.start!.toJSDate(), lte: interval.end!.toJSDate() },
          },
        }),
      ]);

      return {
        start: interval.start!.toJSDate(),
        end: interval.end!.toJSDate(),

        usersCount: users._count._all ?? 0,
        wageredCount: wagers._count._all ?? 0,
        wageredTotal: new Decimal(wagers._sum.wagered ?? 0),
      };
    });

    return await Promise.all(aggregates);
  }
}
