import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../libs/common/src';
import { StoreChallengeStatus, WalletType } from '@app/common/prisma/.generated/enums';
import { PrismaTransaction } from '@app/common/prisma/prisma.types';

@Injectable()
export class ChallengesSubscriptionService {
  constructor(private readonly prisma: PrismaService) {}

  public async setChallengesProgressAfterSubscribe(
    creatorId: string,
    userId: string,
    walletId: string,
    tx: PrismaTransaction = this.prisma.$,
  ): Promise<void> {
    const activeCreatorStoreChallenges = await tx.storeChallenge.findMany({
      where: { status: StoreChallengeStatus.ACTIVE, store: { ownerId: creatorId } },
      select: { id: true },
    });

    await tx.userChallengeProgress.createMany({
      data: activeCreatorStoreChallenges.map(({ id: challengeId }) => ({
        userId,
        storeChallengeId: challengeId,
        walletId,
      })),
      skipDuplicates: true,
    });
  }

  public async deleteChallengesProgressAfterUnsubscribe(
    creatorId: string,
    userId: string,
    tx: PrismaTransaction = this.prisma.$,
  ): Promise<void> {
    await tx.userChallengeProgress.deleteMany({
      where: {
        userId: userId,
        storeChallenge: { store: { ownerId: creatorId } },
      },
    });
  }

  public async setChallengesProgressAfterRegister(
    userId: string,
    walletId: string,
    tx: PrismaTransaction = this.prisma.$,
  ): Promise<void> {
    const store = await tx.store.findFirst({ where: { type: WalletType.GENERAL } });

    if (!store) {
      return;
    }

    const activeCreatorStoreChallenges = await tx.storeChallenge.findMany({
      where: { status: StoreChallengeStatus.ACTIVE, storeId: store.id },
      select: { id: true },
    });

    await tx.userChallengeProgress.createMany({
      data: activeCreatorStoreChallenges.map(({ id: challengeId }) => ({
        userId,
        storeChallengeId: challengeId,
        walletId,
      })),
      skipDuplicates: true,
    });
  }
}
