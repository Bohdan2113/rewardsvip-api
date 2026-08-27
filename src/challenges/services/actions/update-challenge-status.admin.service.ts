import { PrismaService } from '@app/common';
import { ChallengeStatus, StoreChallengeStatus, UserRole, WalletType } from '@app/common/prisma/.generated/enums';
import { PrismaTransaction } from '@app/common/prisma/prisma.types';
import { Injectable } from '@nestjs/common';
import { ChainResponse } from 'src/challenges/dto/response/chain/chain.response';
import { ChallengeChainResponse } from 'src/challenges/dto/response/chain/challenge.chain.response';
import { ChallengeResponse } from 'src/challenges/dto/response/challenge.response';

@Injectable()
export class UpdateChallengeAdminStatusAction {
  constructor(private readonly prisma: PrismaService) {}

  public async updateStatus(user: Express.User, challenge: ChallengeResponse, tx: PrismaTransaction = this.prisma.$) {
    switch (challenge.status) {
      case StoreChallengeStatus.DRAFT:
        return this.draftUpdate(challenge, tx);
      case StoreChallengeStatus.ACTIVE:
        return this.activeUpdate(challenge);
    }
  }

  public async updateChainStatus(chain: ChainResponse, tx: PrismaTransaction = this.prisma.$) {
    switch (chain.status) {
      case StoreChallengeStatus.DRAFT:
        return this.draftChainUpdate(chain, tx);
      case StoreChallengeStatus.ACTIVE:
        return this.activeChainUpdate(chain.storeId, chain.challenges, tx);
    }
  }

  private async draftUpdate(challenge: ChallengeResponse, prisma: PrismaTransaction) {
    await prisma.userChallengeProgress.updateMany({
      where: { status: ChallengeStatus.COMPLETED, storeChallenge: { id: challenge.id } },
      data: { status: ChallengeStatus.ARCHIVED },
    });
    await prisma.challengeMeta.deleteMany({ where: { storeChallengeId: challenge.id } });
    return await prisma.userChallengeProgress.deleteMany({
      where: {
        status: { not: ChallengeStatus.ARCHIVED },
        storeChallengeId: challenge.id,
        storeChallenge: { challengeTemplate: { serviceType: WalletType.GENERAL } },
      },
    });
  }

  private async activeUpdate(challenge: ChallengeResponse) {
    const users = await this.prisma.$.user.findMany({
      where: {
        NOT: { roles: { has: UserRole.ADMIN } },
        wallets: { some: { type: WalletType.GENERAL } },
      },
      select: {
        id: true,
        wallets: {
          where: { type: WalletType.GENERAL },
          take: 1,
          select: { id: true },
        },
      },
    });

    if (users.length === 0) {
      return;
    }

    await this.prisma.$.userChallengeProgress.createMany({
      data: users.map((u) => ({
        userId: u.id,
        storeChallengeId: challenge.id,
        walletId: u.wallets[0].id,
      })),
      skipDuplicates: true,
    });
  }

  private async draftChainUpdate(chain: ChainResponse, prisma: PrismaTransaction) {
    const storeChallengeIds = chain.challenges.map((c) => c.challenge.id);

    await prisma.storeChallenge.updateMany({
      where: {
        id: { in: storeChallengeIds },
        storeId: chain.storeId,
        challengeTemplate: { serviceType: WalletType.GENERAL },
      },
      data: { status: StoreChallengeStatus.DRAFT },
    });

    await prisma.challengeMeta.deleteMany({ where: { chainId: chain.id } });

    await prisma.userChallengeProgress.updateMany({
      where: {
        status: ChallengeStatus.COMPLETED,
        storeChallenge: { challengeChainChallenge: { some: { chainId: chain.id } } },
      },
      data: { status: ChallengeStatus.ARCHIVED },
    });

    return await prisma.userChallengeProgress.deleteMany({
      where: {
        status: { not: ChallengeStatus.ARCHIVED },
        storeChallengeId: { in: storeChallengeIds },
        storeChallenge: { challengeTemplate: { serviceType: WalletType.GENERAL } },
      },
    });
  }

  private async activeChainUpdate(storeId: string, challenges: ChallengeChainResponse[], prisma: PrismaTransaction) {
    const wallets = await prisma.wallet.findMany({
      where: {
        type: WalletType.GENERAL,
        user: { NOT: { roles: { has: UserRole.ADMIN } } },
      },
      select: { id: true, userId: true },
    });

    if (wallets.length === 0) {
      return;
    }

    const data = wallets.flatMap(({ id: walletId, userId }) =>
      challenges.map(({ challenge: { id: storeChallengeId } }) => ({
        userId,
        storeChallengeId,
        walletId,
      })),
    );

    await prisma.storeChallenge.updateMany({
      where: {
        id: { in: challenges.map((c) => c.challenge.id) },
        storeId,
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
