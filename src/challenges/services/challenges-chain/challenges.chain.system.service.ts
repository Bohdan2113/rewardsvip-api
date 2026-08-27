import { ChallengeStatus } from '@app/common/prisma/.generated/enums';
import { PrismaService } from '@app/common/prisma/prisma.service';
import { PrismaTransaction } from '@app/common/prisma/prisma.types';
import { uniqueByProps } from '@app/common/shared/utils/unique';
import { Injectable } from '@nestjs/common';
import { IRestartChainPayload, IRestartChallengesPayload } from 'src/challenges/types/chain.restart.types';

@Injectable()
export class ChainSystemService {
  constructor(private readonly prisma: PrismaService) {}

  public async restartChain(tx: PrismaTransaction, payload: IRestartChainPayload[]) {
    const uniquePayload = uniqueByProps(payload, ['chainId', 'userId']);
    const restartMap = new Map<string, string>();
    const needAddToArchiveIds: string[] = [];
    const needDeleteIds: string[] = [];

    uniquePayload.forEach(({ chainId, userId, firstChainChallengeId }) => {
      restartMap.set(`${chainId}:${userId}`, firstChainChallengeId);
    });

    const progresses = await tx.userChallengeProgress.findMany({
      where: {
        userId: { in: uniquePayload.map((p) => p.userId) },
        status: { not: ChallengeStatus.ARCHIVED },
        storeChallenge: {
          challengeChainChallenge: {
            some: { chainId: { in: uniquePayload.map((p) => p.chainId) } },
          },
        },
      },
      select: {
        id: true,
        status: true,
        storeChallenge: {
          select: {
            id: true,
            challengeChainChallenge: { select: { chainId: true } },
            store: { select: { id: true } },
            challengeTemplate: { select: { type: true } },
          },
        },
        user: {
          select: {
            id: true,
            wallets: { select: { storeId: true, id: true } },
          },
        },
      },
    });

    const byId = new Map(progresses.map((ch) => [ch.id, ch]));

    const walletMap = new Map<string, string>();
    progresses.forEach((ch) => {
      const userId = ch.user.id;
      ch.user.wallets.forEach((w) => {
        walletMap.set(`${userId}:${w.storeId}`, w.id);
      });
    });

    const payloads: IRestartChallengesPayload[] = [];
    for (const ch of progresses) {
      const chainId = ch.storeChallenge.challengeChainChallenge[0].chainId;
      const key = `${chainId}:${ch.user.id}`;
      const firstId = restartMap.get(key);

      if (!firstId) {
        continue;
      }

      if (ch.status === ChallengeStatus.COMPLETED) {
        needAddToArchiveIds.push(ch.id);
      } else {
        needDeleteIds.push(ch.id);
      }

      const walletId = walletMap.get(`${ch.user.id}:${ch.storeChallenge.store.id}`)!;

      const firstType = byId.get(firstId)!.storeChallenge.challengeTemplate.type;
      const currType = ch.storeChallenge.challengeTemplate.type;

      let status: ChallengeStatus = ChallengeStatus.IN_PROCESS;
      if (ch.id === firstId && firstType === currType) {
        status = ChallengeStatus.CAN_REWARD;
      }

      payloads.push({
        userId: ch.user.id,
        status,
        storeChallengeId: ch.storeChallenge.id,
        walletId,
      });
    }

    await tx.userChallengeProgress.updateMany({
      where: { id: { in: needAddToArchiveIds } },
      data: { status: ChallengeStatus.ARCHIVED },
    });

    await tx.userChallengeProgress.deleteMany({
      where: { id: { in: needDeleteIds } },
    });

    await tx.userChallengeProgress.createMany({ data: payloads });
  }
}
