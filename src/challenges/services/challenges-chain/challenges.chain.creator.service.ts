import { PrismaService } from '@app/common';
import { Prisma } from '@app/common/prisma/.generated/client';
import { CheckType, StoreChallengeStatus, WalletType } from '@app/common/prisma/.generated/enums';
import { BadRequestException, Injectable } from '@nestjs/common';
import { CreateChainArrayBody, CreateChainBody } from '../../dto/request/body/chain/create.chain.body';
import { UpdateStatusChainBody } from '../../dto/request/body/chain/update-status.chain';
import { ChallengesChainPaginateQuery } from '../../dto/request/query/challenges-chain.query';
import { ChainResponse } from '../../dto/response/chain/chain.response';
import { reorderChainChallenges } from '../../utils/reorder.util';
import { UpdateChallengeCreatorStatusAction } from '../actions/update-challenge-status.creator.service';

@Injectable()
export class ChainCreatorService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly updateChallengeCreatorStatusAction: UpdateChallengeCreatorStatusAction,
  ) {}

  public async createChain(user: Express.User, payload: CreateChainArrayBody) {
    const storeId = user.store?.id;

    if (!storeId) {
      throw new BadRequestException({ code: 'STORE_NOT_FOUND' });
    }

    const uniqueItems = [...new Map(payload.items.map((item) => [item.challengeId, item])).values()];

    const challenges = await this.prisma.$.storeChallenge.findMany({
      where: {
        id: { in: uniqueItems.map((i) => i.challengeId) },
        isChain: false,
        status: StoreChallengeStatus.DRAFT,
        challengeTemplate: { checkType: CheckType.AUTO },
        storeId,
      },
      select: { id: true, settings: { select: { id: true } } },
    });

    const hasSettings = challenges.find((c) => c.settings);

    if (hasSettings) {
      throw new BadRequestException({
        code: 'CHALLENGE_CANT_ADD_CHALLENGE_WITH_SETTINGS',
        message: `Challenge Id: ${hasSettings.id}`,
      });
    }

    if (uniqueItems.length !== challenges.length) {
      throw new BadRequestException({ code: 'CHALLENGE_NOT_FOUND' });
    }

    const [_, chain] = await this.prisma.$.$transaction([
      this.prisma.$.storeChallenge.updateMany({
        where: { id: { in: challenges.map((item) => item.id) }, storeId },
        data: {
          isChain: true,
        },
      }),
      this.prisma.$.challengeChain.create({
        data: {
          storeId: storeId,
          type: WalletType.STREAMER,
          challenges: {
            create: uniqueItems.map((item) => ({
              challenge: { connect: { id: item.challengeId } },
              order: item.order,
            })),
          },
        },
        select: ChainResponse.prismaSelect(),
      }),
    ]);

    return chain;
  }

  public async addChallenge(user: Express.User, chainId: string, payload: CreateChainBody) {
    const storeId = user.store?.id;

    if (!storeId) {
      throw new BadRequestException({ code: 'STORE_NOT_FOUND' });
    }

    const [chain, challenge, existing] = await Promise.all([
      this.prisma.$.challengeChain.findUnique({
        where: { id: chainId, storeId: storeId },
        select: { id: true, status: true, challenges: true },
      }),
      this.prisma.$.storeChallenge.findUnique({
        where: { id: payload.challengeId, storeId, isChain: false, status: { not: StoreChallengeStatus.ACTIVE } },
      }),
      this.prisma.$.challengeChainChallenge.findUnique({
        where: { chainId_challengeId: { chainId, challengeId: payload.challengeId } },
      }),
    ]);

    if (!chain) {
      throw new BadRequestException({ code: 'CHALLENGE_CHAIN_NOT_FOUND' });
    }

    if (existing) {
      throw new BadRequestException({ code: 'CHALLENGE_EXIST' });
    }

    if (!challenge) {
      throw new BadRequestException({ code: 'CHALLENGE_NOT_FOUND' });
    }

    return await this.prisma.$.$transaction(async (tx) => {
      const newChallenge = await tx.challengeChainChallenge.create({
        data: { ...payload, chainId: chain.id },
      });

      const reordered = reorderChainChallenges([...chain.challenges, newChallenge], { items: [payload] });

      for (const reorder of reordered) {
        await tx.challengeChainChallenge.update({
          where: { id: reorder.id },
          data: { order: reorder.order },
        });
      }

      await tx.storeChallenge.updateMany({
        where: { id: { in: reordered.map((r) => r.challengeId) }, storeId },
        data: { isChain: true },
      });

      return await tx.challengeChain.findUniqueOrThrow({
        where: { id: chainId },
        select: ChainResponse.prismaSelect(),
      });
    });
  }

  public async chainChallengeOrder(user: Express.User, chainId: string, payload: CreateChainArrayBody) {
    const storeId = user.store?.id;

    if (!storeId) {
      throw new BadRequestException({ code: 'STORE_NOT_FOUND' });
    }

    const chain = await this.prisma.$.challengeChain.findUnique({
      where: { id: chainId, storeId },
      select: { id: true, status: true, challenges: true },
    });

    if (!chain) {
      throw new BadRequestException({ code: 'CHALLENGE_NOT_FOUND' });
    }

    if (chain.status === StoreChallengeStatus.ACTIVE) {
      throw new BadRequestException({ code: 'CHALLENGE_IS_ACTIVE' });
    }

    const reordered = reorderChainChallenges(chain.challenges, payload);

    return await this.prisma.$.$transaction(async (tx) => {
      for (const reorder of reordered) {
        await tx.challengeChainChallenge.update({
          where: { id: reorder.id },
          data: { order: reorder.order },
        });
      }

      return await tx.challengeChain.findUniqueOrThrow({
        where: { id: chainId, storeId },
        select: ChainResponse.prismaSelect(),
      });
    });
  }

  public async deleteChallenge(user: Express.User, chainId: string, challengeId: string) {
    const storeId = user.store?.id;

    if (!storeId) {
      throw new BadRequestException({ code: 'STORE_NOT_FOUND' });
    }

    const chainChallenge = await this.prisma.$.challengeChainChallenge.findUnique({
      where: { chainId_challengeId: { chainId, challengeId }, chain: { storeId } },
      select: { id: true, chain: { select: { status: true } } },
    });

    if (!chainChallenge) {
      throw new BadRequestException({ code: 'CHALLENGE_NOT_FOUND' });
    }

    if (chainChallenge.chain.status === StoreChallengeStatus.ACTIVE) {
      throw new BadRequestException({ code: 'CHALLENGE_IS_ACTIVE' });
    }

    return await this.prisma.$.$transaction(async (tx) => {
      await tx.challengeChainChallenge.delete({
        where: {
          chainId_challengeId: {
            chainId,
            challengeId,
          },
          chain: { storeId },
        },
      });

      await tx.storeChallenge.update({ where: { id: challengeId, storeId }, data: { isChain: false } });

      const challengesChain = await tx.challengeChainChallenge.findMany({
        where: { chainId, chain: { storeId } },
        orderBy: { order: 'asc' },
        select: { id: true },
      });

      for (const [index, item] of challengesChain.entries()) {
        await tx.challengeChainChallenge.update({
          where: { id: item.id, chain: { storeId } },
          data: { order: index },
        });
      }

      return tx.challengeChain.findUniqueOrThrow({
        where: { id: chainId, storeId },
        select: ChainResponse.prismaSelect(),
      });
    });
  }

  public async deleteChain(chainId: string, user: Express.User) {
    const storeId = user.store?.id;

    if (!storeId) {
      throw new BadRequestException({ code: 'STORE_NOT_FOUND' });
    }

    const chain = await this.prisma.$.challengeChain.findUnique({
      where: { id: chainId, storeId },
      select: ChainResponse.prismaSelect(),
    });

    if (!chain) {
      throw new BadRequestException({ code: 'CHALLENGE_NOT_FOUND' });
    }

    if (chain.status === StoreChallengeStatus.ACTIVE) {
      throw new BadRequestException({ code: 'CHALLENGE_IS_ACTIVE' });
    }

    const challengeIds = chain.challenges.map((c) => c.challenge.id);

    const [deletedChain] = await this.prisma.$transaction([
      this.prisma.$.challengeChain.delete({
        where: { id: chain.id, storeId },
        select: ChainResponse.prismaSelect(),
      }),
      this.prisma.$.storeChallenge.updateMany({
        where: { id: { in: challengeIds }, storeId },
        data: { isChain: false },
      }),
    ]);

    return deletedChain;
  }

  public async getOneChain(chainId: string, user: Express.User) {
    const storeId = user.store?.id;

    if (!storeId) {
      throw new BadRequestException({ code: 'STORE_NOT_FOUND' });
    }

    const chain = await this.prisma.$.challengeChain.findUnique({
      where: { id: chainId, storeId },
      select: ChainResponse.prismaSelect(),
    });

    if (!chain) {
      throw new BadRequestException({ code: 'CHALLENGE_NOT_FOUND' });
    }

    return chain;
  }

  public async getAllChains(user: Express.User, query: ChallengesChainPaginateQuery) {
    const storeId = user.store?.id;

    if (!storeId) {
      throw new BadRequestException({ code: 'STORE_NOT_FOUND' });
    }

    return await this.prisma.$.challengeChain.findManyWithCount(
      { skip: query.skip ?? Prisma.skip, take: query.take },
      {
        where: {
          status: { in: query.statuses ?? Prisma.skip },
          storeId,
        },
        orderBy: { createdAt: Prisma.SortOrder.desc },
        select: ChainResponse.prismaSelect(),
      },
    );
  }

  public async updateChainStatus(chainId: string, user: Express.User, payload: UpdateStatusChainBody) {
    const storeId = user.store?.id;

    if (!storeId) {
      throw new BadRequestException({ code: 'STORE_NOT_FOUND' });
    }

    const chain = await this.prisma.$.challengeChain.findUnique({
      where: { id: chainId, storeId },
      select: ChainResponse.prismaSelect(),
    });

    if (!chain) {
      throw new BadRequestException({ code: 'CHALLENGE_CHAIN_NOT_FOUND' });
    }

    if (chain.status === payload.status) {
      return chain;
    }

    return await this.prisma.$.$transaction(async (tx) => {
      chain.status = payload.status;

      await this.updateChallengeCreatorStatusAction.updateChainStatus(user, chain, tx);

      return await tx.challengeChain.update({
        where: { id: chain.id },
        data: { status: payload.status },
        select: ChainResponse.prismaSelect(),
      });
    });
  }
}
