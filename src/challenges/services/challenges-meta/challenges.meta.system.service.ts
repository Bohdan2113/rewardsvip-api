import { PrismaService } from '@app/common/prisma/prisma.service';
import { PrismaTransaction } from '@app/common/prisma/prisma.types';
import { Injectable } from '@nestjs/common';
import { TChainMetaPayload } from 'src/challenges/types/challenges.meta.types';

@Injectable()
export class ChallengesMetaSystemService {
  constructor(private readonly prisma: PrismaService) {}

  public async upsertChainMeta(payload: TChainMetaPayload[], tx: PrismaTransaction = this.prisma.$) {
    const updates: Promise<unknown>[] = [];

    for (const item of payload) {
      updates.push(
        tx.challengeMeta.upsert({
          where: { chainId_userId: { chainId: item.chainId, userId: item.userId } },
          create: item,
          update: { lastComplete: item.lastComplete },
        }),
      );
    }

    await Promise.all(updates);
  }

  public async upsertChallengeMeta(payload: string[], tx: PrismaTransaction = this.prisma.$) {
    const updates: Promise<unknown>[] = [];

    for (const item of payload) {
      updates.push(
        tx.challengeMeta.upsert({
          where: { storeChallengeId: item },
          create: {
            storeChallengeId: item,
            claimCount: 1,
          },
          update: { claimCount: { increment: 1 } },
        }),
      );
    }

    await Promise.all(updates);
  }
}
