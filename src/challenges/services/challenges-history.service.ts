import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../libs/common/src';
import { ChallengeStatus, Prisma } from '../../../libs/common/src/prisma/.generated/client';
import { ChallengesHistoryQuery } from '../dto/request/query/challenges.history.query';
import { ChallengeHistoryUserResponse } from '../dto/response/challenge.history.user.response';
import { ChallengeUserStatsResponse } from '../dto/response/stats/challenge.user.stats.response';

@Injectable()
export class ChallengesHistoryService {
  constructor(private readonly prisma: PrismaService) {}

  public async getAllChallengesHistory(userId: string, query: ChallengesHistoryQuery) {
    return await this.prisma.$.userChallengeProgress.findManyWithCount(
      { skip: query.skip, take: query.take },
      {
        where: {
          userId,
          wallet: { transactions: { some: { type: query.transactionType ?? Prisma.skip } } },
          status: { in: [ChallengeStatus.ARCHIVED, ChallengeStatus.COMPLETED, ChallengeStatus.FAILED] },
          storeChallenge: { challengeTemplate: { type: query.type ?? Prisma.skip } },
        },
        orderBy: { completedAt: Prisma.SortOrder.desc },
        select: ChallengeHistoryUserResponse.prismaSelect(userId),
      },
    );
  }

  public async getAllChallengesStats(userId: string, creatorId: string): Promise<ChallengeUserStatsResponse> {
    const [txResult, scResult] = await Promise.all([
      this.prisma.$.transaction.aggregate({
        where: {
          userChallengeProgress: {
            storeChallenge: { store: { ownerId: creatorId } },
            userId,
            status: {
              in: [ChallengeStatus.COMPLETED, ChallengeStatus.ARCHIVED],
            },
          },
        },
        _sum: { amount: true },
        _count: { id: true },
      }),

      this.prisma.$.storeChallenge.aggregate({
        where: {
          store: { ownerId: creatorId },
          userChallenges: {
            some: {
              userId,
              status: {
                in: [ChallengeStatus.COMPLETED, ChallengeStatus.ARCHIVED, ChallengeStatus.CAN_REWARD],
              },
            },
          },
        },
        _sum: { rewardAmount: true },
      }),
    ]);

    const {
      _sum: { amount: totalTokens },
      _count: { id: countTransactions },
    } = txResult;

    const {
      _sum: { rewardAmount: totalRewardAmount },
    } = scResult;

    return {
      totalGemsEarned: totalRewardAmount ? totalRewardAmount.toString() : '0',
      totalGemsClaimed: totalTokens ? totalTokens.toString() : '0',
      totalQuestsCompleted: countTransactions,
    };
  }
}
