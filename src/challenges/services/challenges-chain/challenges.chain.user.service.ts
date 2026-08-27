import { BadRequestException, Injectable } from '@nestjs/common';
import { Prisma, StoreChallengeStatus, WalletType } from '@app/common/prisma/.generated/client';
import { PaginatedQuery } from '@app/common/shared/dto/requests/query/paginated.query';
import { PrismaService } from '@app/common';
import { ChainUserResponse } from 'src/challenges/dto/response/chain/chain.user.response';

@Injectable()
export class ChainUserService {
  constructor(private readonly prisma: PrismaService) {}

  public async getAllGlobalChains(userId: string, query: PaginatedQuery) {
    return await this.prisma.$.challengeChain.findManyWithCount(
      { skip: query.skip ?? Prisma.skip, take: query.take },
      {
        where: {
          status: StoreChallengeStatus.ACTIVE,
          type: WalletType.GENERAL,
        },
        orderBy: { createdAt: Prisma.SortOrder.desc },
        select: ChainUserResponse.prismaSelect(userId),
      },
    );
  }

  public async getAllChains(creatorId: string, userId: string, query: PaginatedQuery) {
    return await this.prisma.$.challengeChain.findManyWithCount(
      { skip: query.skip ?? Prisma.skip, take: query.take },
      {
        where: {
          status: StoreChallengeStatus.ACTIVE,
          store: { ownerId: creatorId },
        },
        orderBy: { createdAt: Prisma.SortOrder.desc },
        select: ChainUserResponse.prismaSelect(userId),
      },
    );
  }

  public async getOneChain(chainId: string, user: Express.User) {
    const chain = await this.prisma.$.challengeChain.findUnique({
      where: {
        status: StoreChallengeStatus.ACTIVE,
        id: chainId,
      },
      select: ChainUserResponse.prismaSelect(user.id),
    });

    if (!chain) {
      throw new BadRequestException({ code: 'CHALLENGE_NOT_FOUND' });
    }

    return chain;
  }
}
