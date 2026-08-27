import { PrismaService } from '@app/common';
import { ChallengeStatus, StoreChallengeStatus, WalletType } from '@app/common/prisma/.generated/enums';
import { PrismaTransaction } from '@app/common/prisma/prisma.types';
import { Injectable } from '@nestjs/common';
import { ChainResponse } from 'src/challenges/dto/response/chain/chain.response';
import { ChallengeChainResponse } from 'src/challenges/dto/response/chain/challenge.chain.response';
import { ChallengeResponse } from 'src/challenges/dto/response/challenge.response';

@Injectable()
export class UpdateChallengeCreatorStatusAction {
  constructor(private readonly prisma: PrismaService) {}

  public async updateStatus(user: Express.User, challenge: ChallengeResponse, tx: PrismaTransaction = this.prisma.$) {
    switch (challenge.status) {
      case StoreChallengeStatus.DRAFT:
        return this.draftUpdate(user.store!.id, challenge, tx);
      case StoreChallengeStatus.ACTIVE:
        return this.activeUpdate(user.id, challenge);
    }
  }

  public async updateChainStatus(user: Express.User, chain: ChainResponse, tx: PrismaTransaction = this.prisma.$) {
    switch (chain.status) {
      case StoreChallengeStatus.DRAFT:
        return this.draftChainUpdate(user, chain, tx);
      case StoreChallengeStatus.ACTIVE:
        return this.activeChainUpdate(user, chain.challenges, tx);
    }
  }

  private async draftUpdate(storeId: string, challenge: ChallengeResponse, prisma: PrismaTransaction) {
    await prisma.userChallengeProgress.updateMany({
      where: { status: ChallengeStatus.COMPLETED, storeChallenge: { id: challenge.id } },
      data: { status: ChallengeStatus.ARCHIVED },
    });
    await prisma.challengeMeta.deleteMany({ where: { storeChallengeId: challenge.id } });
    return await prisma.userChallengeProgress.deleteMany({
      where: {
        status: { not: ChallengeStatus.ARCHIVED },
        storeChallengeId: challenge.id,
        storeChallenge: { storeId: storeId },
      },
    });
  }

  private async activeUpdate(userId: string, challenge: ChallengeResponse) {
    const wallets = await this.prisma.$.wallet.findMany({
      where: {
        storeId: challenge.storeId,
        type: WalletType.STREAMER,
        user: {
          subscriptions: {
            some: { subscribedToId: userId },
          },
        },
      },
      select: { id: true, userId: true },
    });

    if (wallets.length === 0) {
      return;
    }

    await this.prisma.$.userChallengeProgress.createMany({
      data: wallets.map(({ userId, id: walletId }) => ({
        userId,
        storeChallengeId: challenge.id,
        walletId,
      })),
      skipDuplicates: true,
    });
  }

  private async draftChainUpdate(user: Express.User, chain: ChainResponse, prisma: PrismaTransaction) {
    const storeChallengeIds = chain.challenges.map((c) => c.challenge.id);

    await prisma.storeChallenge.updateMany({
      where: {
        id: { in: storeChallengeIds },
        storeId: user.store!.id,
        challengeTemplate: { serviceType: WalletType.STREAMER },
      },
      data: { status: StoreChallengeStatus.DRAFT },
    });

    await prisma.userChallengeProgress.updateMany({
      where: {
        status: ChallengeStatus.COMPLETED,
        storeChallenge: {
          storeId: user.store!.id,
          challengeTemplate: { serviceType: WalletType.STREAMER },
          challengeChainChallenge: { some: { chainId: chain.id } },
        },
      },
      data: { status: ChallengeStatus.ARCHIVED },
    });

    return await prisma.userChallengeProgress.deleteMany({
      where: {
        status: { not: ChallengeStatus.ARCHIVED },
        storeChallengeId: { in: storeChallengeIds },
        storeChallenge: { storeId: user.store!.id, challengeTemplate: { serviceType: WalletType.STREAMER } },
      },
    });
  }

  private async activeChainUpdate(user: Express.User, challenges: ChallengeChainResponse[], prisma: PrismaTransaction) {
    const subscribers = await this.prisma.$.subscription.findMany({
      where: {
        subscribedToId: user.id,
        subscriber: { wallets: { some: { storeId: user.store!.id, type: WalletType.STREAMER } } },
      },
      select: {
        id: true,
        subscriberId: true,
        subscriber: {
          select: {
            wallets: { select: { id: true }, where: { storeId: user.store!.id } },
          },
        },
      },
    });

    const data = subscribers.flatMap(({ subscriber, subscriberId }) =>
      challenges.map(({ challenge: { id: storeChallengeId } }) => ({
        userId: subscriberId,
        storeChallengeId,
        walletId: subscriber.wallets[0].id,
      })),
    );

    await prisma.storeChallenge.updateMany({
      where: {
        id: { in: challenges.map((c) => c.challenge.id) },
        storeId: user.store!.id,
      },
      data: {
        status: StoreChallengeStatus.ACTIVE,
      },
    });

    await prisma.userChallengeProgress.createMany({
      data,
      skipDuplicates: true,
    });
  }
}
