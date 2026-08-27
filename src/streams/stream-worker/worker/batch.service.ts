import { PrismaService, RedisService } from '@app/common';
import { ChallengeStatus, Prisma, WalletType } from '@app/common/prisma/.generated/client';
import { ChallengeType, TransactionTag, TransactionType } from '@app/common/prisma/.generated/enums';
import { Injectable } from '@nestjs/common';
import { DateTime } from 'luxon';
import { TransactionCommonService } from 'src/transactions/services/transaction.common.service';
import { HashMapped, ParsedWorkerStreamKey } from '../type/worker.type';

@Injectable()
export class WorkerBatchService {
  constructor(
    private readonly redis: RedisService,
    private readonly transactionsService: TransactionCommonService,
    private readonly prisma: PrismaService,
  ) {}

  public async batchData(hashes: HashMapped[], meta: ParsedWorkerStreamKey) {
    const store = await this.prisma.$.store.findFirst({
      select: { id: true, ownerId: true },
      where: {
        type: WalletType.STREAMER,
        owner: { oauthTokens: { some: { provider: meta.provider, accountId: meta.streamId } } },
      },
    });

    if (!store) {
      return;
    }

    const [tokens, challenges] = await Promise.all([
      this.prisma.$.oAuthToken.findMany({
        select: { userId: true, accountId: true },
        where: {
          provider: meta.provider,
          accountId: { in: hashes.map((hash) => hash.snapshot!.userId) },
          user: {
            wallets: {
              some: {
                type: WalletType.TIME_BASED,
                storeId: store.id,
                transactions: {
                  none: {
                    type: TransactionType.CREDIT,
                    tag: TransactionTag.TIME_BASED,
                    createdAt: { gte: DateTime.now().startOf('minute').toJSDate() },
                  },
                },
              },
            },
          },
        },
      }),
      this.prisma.$.userChallengeProgress.findMany({
        select: {
          id: true,
          userId: true,
          progressDuration: true,
          storeChallenge: { select: { targetDuration: true } },
        },
        where: {
          status: ChallengeStatus.IN_PROCESS,
          user: {
            oauthTokens: {
              some: {
                provider: meta.provider,
                accountId: { in: hashes.map((hash) => hash.snapshot!.userId) },
              },
            },
            wallets: {
              some: {
                type: WalletType.TIME_BASED,
                storeId: store.id,
                transactions: {
                  none: {
                    type: TransactionType.CREDIT,
                    tag: TransactionTag.TIME_BASED,
                    createdAt: { gte: DateTime.now().startOf('minute').toJSDate() },
                  },
                },
              },
            },
          },
          storeChallenge: {
            storeId: store.id,
            challengeTemplate: { type: ChallengeType.TIME_BASED, provider: { name: meta.provider } },
          },
        },
      }),
    ]);

    const watches = hashes
      .filter((hash) => tokens.some((token) => token.accountId === hash.snapshot!.userId))
      .reduce((map, hash) => {
        const token = tokens.find((token) => token.accountId === hash.snapshot!.userId);
        return map.set(token!.userId, Number(hash.timeWatched) + (map.get(token!.userId) || 0));
      }, new Map<string, number>());

    await this.prisma.$.$transaction(async (tx) => {
      // increment progress of challenges
      for (const progress of challenges) {
        const progressDuration = progress.progressDuration + watches.get(progress.userId)!;
        const progressAmount = Math.min(progressDuration, progress.storeChallenge.targetDuration);
        const isCompleted = progressDuration >= progress.storeChallenge.targetDuration;

        await tx.userChallengeProgress.updateMany({
          where: { id: progress.id },
          data: {
            progressAmount: progressAmount,
            progressDuration: progressDuration,

            completedAt: isCompleted ? DateTime.now().toJSDate() : Prisma.skip,
            status: isCompleted ? ChallengeStatus.CAN_REWARD : ChallengeStatus.IN_PROCESS,
          },
        });
      }

      // increment wallets by watch time
      for (const token of tokens) {
        await this.transactionsService.createWalletTransaction(
          { amount: watches.get(token.userId)!, type: TransactionType.CREDIT, tag: TransactionTag.TIME_BASED },
          { userId: token.userId, storeId: store.id, type: WalletType.TIME_BASED },
          tx,
        );
      }

      // destroy expired keys
      if (hashes.some((hash) => hash.snapshot!.expiredKey)) {
        await this.redis.workerClient.unlink(hashes.map((hash) => hash.snapshot!.expiredKey));
      }
    });
  }
}
