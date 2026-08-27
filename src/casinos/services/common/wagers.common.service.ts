import { Injectable } from '@nestjs/common';
import { DateTime } from 'luxon';
import { MurLock } from 'murlock';
import { TransactionCommonService } from 'src/transactions/services/transaction.common.service';
import { PrismaService } from '../../../../libs/common/src';
import {
  ChallengeType,
  Prisma,
  TransactionTag,
  TransactionType,
  WalletType,
} from '../../../../libs/common/src/prisma/.generated/client';
import { Decimal } from '../../../../libs/common/src/prisma/.generated/internal/prismaNamespace';
import { ChallengesService } from '../../../challenges/services/challenges.service';
import { LeaderboardsCommonService } from '../../../leaderboards/services/leaderboards.common.service';
import { PushWagerType } from '../../casinos.enum';

@Injectable()
export class CasinosWagersCommonService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly challengesService: ChallengesService,
    private readonly leaderboardsService: LeaderboardsCommonService,
    private readonly transactionsService: TransactionCommonService,
  ) {}

  @MurLock(10000, 'push-wagers', 'metadata.creatorId', 'metadata.providerId')
  public async pushUserWagers(
    type: PushWagerType,
    metadata: Pick<Prisma.CasinoWagerModel, 'creatorId' | 'providerId'>,
    records: Pick<Prisma.CasinoWagerModel, 'wagered' | 'casinoUsername'>[],
  ) {
    await this.prisma.$.casinoReferral.createMany({
      skipDuplicates: true,
      data: records.map((record) => ({ providerId: metadata.providerId, casinoUsername: record.casinoUsername })),
    });

    const [provider, wagers, leaderboards] = await Promise.all([
      this.prisma.$.casinoProvider.findFirstOrThrow({
        where: { id: metadata.providerId },
        select: { id: true, wagerCoefficient: true, experienceCoefficient: true },
      }),
      this.prisma.$.casinoWager.groupBy({
        by: ['providerId', 'casinoUsername'],
        _sum: { wageredRaw: true },
        where: {
          wagered: { gt: 0 },
          creatorId: metadata.creatorId,
          providerId: metadata.providerId,
          casinoUsername: { in: records.map((wager) => wager.casinoUsername) },
        },
      }),
      this.prisma.$.leaderboard.findMany({
        select: { id: true },
        where: {
          creatorId: metadata.creatorId,
          providerId: metadata.providerId,
          startedAt: { lte: DateTime.now().toJSDate() },
          endedAt: { gte: DateTime.now().toJSDate() },
        },
      }),
    ]);

    const data = records.map<Prisma.CasinoWagerCreateManyInput>((record) => {
      const exist = wagers.find((wager) => wager.casinoUsername.toLowerCase() === record.casinoUsername.toLowerCase());

      const delta =
        type === PushWagerType.PARTIAL
          ? new Decimal(record.wagered)
          : new Decimal(record.wagered).minus(exist?._sum?.wageredRaw ?? 0);

      const raw = new Decimal(exist?._sum?.wageredRaw ?? 0).plus(delta).gte(0)
        ? new Decimal(delta)
        : new Decimal(exist?._sum?.wageredRaw ?? 0).negated();

      return {
        providerId: provider.id,
        creatorId: metadata.creatorId,
        casinoUsername: record.casinoUsername,

        wageredRaw: new Decimal(raw),
        wagered: new Decimal(raw).mul(provider.wagerCoefficient),
      };
    });

    return await this.prisma.$.$transaction(async (tx) => {
      const created = await tx.casinoWager.createManyAndReturn({
        data: data.filter((record) => new Decimal(record.wagered.toString()).abs().gte(0.01)),
        select: {
          id: true,
          wagered: true,
          referral: {
            select: {
              subscriptionReferral: {
                select: {
                  subscription: {
                    select: {
                      subscriberId: true,
                      subscribedTo: { select: { store: { select: { id: true } } } },
                    },
                  },
                },
              },
            },
          },
        },
      });

      // sync participating leaderboards
      for (const leaderboard of leaderboards) {
        await this.leaderboardsService.syncLeaderboard(leaderboard.id, tx);
      }

      // sync referrals levels and challenges
      for (const wager of created.filter((wager) => wager.referral.subscriptionReferral && !wager.wagered.isZero())) {
        const user = await tx.user.findFirstOrThrow({
          select: { id: true, experiencePoints: true },
          where: { id: wager.referral.subscriptionReferral!.subscription.subscriberId },
        });

        const level = await tx.experienceLevel.findFirstOrThrow({
          select: { level: true, points: true },
          orderBy: { points: Prisma.SortOrder.desc },
          where: { points: { lte: user.experiencePoints.add(wager.wagered.mul(provider.experienceCoefficient)) } },
        });

        await tx.user.update({
          select: { id: true },
          where: { id: user.id },
          data: {
            experienceLevel: { set: level.level },
            experiencePoints: { increment: Decimal.max(0, wager.wagered.mul(provider.experienceCoefficient)) },
          },
        });

        await this.challengesService.challengeProgress(
          ChallengeType.WAGER,
          {
            userId: user.id,
            providerId: provider.id,
            value: Decimal.max(0, wager.wagered),
          },
          tx,
        );

        await this.transactionsService.createWalletTransaction(
          {
            casinoWagerId: wager.id,
            tag: TransactionTag.WAGER,
            amount: wager.wagered.abs(),
            type: wager.wagered.gte(0) ? TransactionType.CREDIT : TransactionType.DEBIT,
          },
          {
            userId: user.id,
            type: WalletType.WAGER,
            storeId: wager.referral!.subscriptionReferral!.subscription.subscribedTo.store!.id,
          },
          tx,
        );
      }
    });
  }
}
