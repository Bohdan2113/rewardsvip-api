import { Prisma } from '@app/common/prisma/.generated/client';
import { StoreChallengeStatus, WalletType } from '@app/common/prisma/.generated/enums';
import { PrismaService } from '@app/common/prisma/prisma.service';
import { BadRequestException, Injectable } from '@nestjs/common';
import { CreateChainArrayBody, CreateChainBody } from 'src/challenges/dto/request/body/chain/create.chain.body';
import { UpdateStatusChainBody } from 'src/challenges/dto/request/body/chain/update-status.chain';
import { ChallengesChainPaginateQuery } from 'src/challenges/dto/request/query/challenges-chain.query';
import { ChainResponse } from 'src/challenges/dto/response/chain/chain.response';
import { reorderChainChallenges } from 'src/challenges/utils/reorder.util';
import { UpdateChallengeAdminStatusAction } from '../actions/update-challenge-status.admin.service';

@Injectable()
export class ChainAdminService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly updateChallengeAdminStatusAction: UpdateChallengeAdminStatusAction,
  ) {}

  public async createChain(payload: CreateChainArrayBody) {
    const store = await this.prisma.$.store.findFirst({
      where: { type: WalletType.GENERAL },
      select: { id: true },
    });

    if (!store) {
      throw new BadRequestException({ code: 'STORE_NOT_FOUND' });
    }

    const uniqueItems = [...new Map(payload.items.map((item) => [item.challengeId, item])).values()];

    const challenges = await this.prisma.$.storeChallenge.findMany({
      where: {
        id: { in: uniqueItems.map((i) => i.challengeId) },
        storeId: store.id,
        isChain: false,
        status: StoreChallengeStatus.DRAFT,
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
        where: { id: { in: challenges.map((item) => item.id) }, storeId: store.id },
        data: {
          isChain: true,
        },
      }),
      this.prisma.$.challengeChain.create({
        data: {
          storeId: store.id,
          type: WalletType.GENERAL,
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

  public async addChallenge(chainId: string, payload: CreateChainBody) {
    const chain = await this.prisma.$.challengeChain.findUnique({
      where: { id: chainId },
      select: { id: true, status: true, storeId: true, challenges: true },
    });

    if (!chain) {
      throw new BadRequestException({ code: 'CHALLENGE_CHAIN_NOT_FOUND' });
    }

    const [challenge, existing] = await Promise.all([
      this.prisma.$.storeChallenge.findUnique({
        where: {
          id: payload.challengeId,
          storeId: chain.storeId,
          isChain: false,
          status: { not: StoreChallengeStatus.ACTIVE },
        },
      }),
      this.prisma.$.challengeChainChallenge.findUnique({
        where: { chainId_challengeId: { chainId, challengeId: payload.challengeId } },
      }),
    ]);

    if (chain.status === StoreChallengeStatus.ACTIVE) {
      throw new BadRequestException({ code: 'CHALLENGE_IS_ACTIVE' });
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
          select: { id: true },
        });
      }

      await tx.storeChallenge.updateMany({
        where: { id: { in: reordered.map((r) => r.challengeId) }, storeId: chain.storeId },
        data: { isChain: true },
      });

      return await tx.challengeChain.findUniqueOrThrow({
        where: { id: chainId },
        select: ChainResponse.prismaSelect(),
      });
    });
  }

  public async chainChallengeOrder(chainId: string, payload: CreateChainArrayBody) {
    const chain = await this.prisma.$.challengeChain.findUnique({
      where: { id: chainId },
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
        where: { id: chainId },
        select: ChainResponse.prismaSelect(),
      });
    });
  }

  public async deleteChallenge(chainId: string, challengeId: string) {
    const chainChallenge = await this.prisma.$.challengeChainChallenge.findUnique({
      where: {
        chainId_challengeId: {
          chainId,
          challengeId,
        },
      },
      select: { id: true, chain: { select: { status: true, storeId: true } } },
    });

    if (!chainChallenge) {
      throw new BadRequestException({ code: 'CHALLENGE_NOT_FOUND' });
    }

    if (chainChallenge.chain.status === StoreChallengeStatus.ACTIVE) {
      throw new BadRequestException({ code: 'CHALLENGE_IS_ACTIVE' });
    }

    const { storeId } = chainChallenge.chain;

    return await this.prisma.$.$transaction(async (tx) => {
      await tx.challengeChainChallenge.delete({
        where: {
          chainId_challengeId: {
            chainId,
            challengeId,
          },
        },
        select: { id: true },
      });

      const challengesChain = await tx.challengeChainChallenge.findMany({
        where: { chainId },
        orderBy: { order: 'asc' },
        select: { id: true },
      });

      for (const [index, item] of challengesChain.entries()) {
        await tx.challengeChainChallenge.update({
          where: { id: item.id },
          data: { order: index },
        });
      }

      await tx.storeChallenge.update({
        where: { id: challengeId, storeId },
        data: { isChain: false },
        select: { id: true },
      });

      return tx.challengeChain.findUniqueOrThrow({
        where: { id: chainId },
        select: ChainResponse.prismaSelect(),
      });
    });
  }

  public async deleteChain(chainId: string) {
    const chain = await this.prisma.$.challengeChain.findUnique({
      where: { id: chainId },
      select: ChainResponse.prismaSelect(),
    });

    if (!chain) {
      throw new BadRequestException({ code: 'CHALLENGE_CHAIN_NOT_FOUND' });
    }

    if (chain.status === StoreChallengeStatus.ACTIVE) {
      throw new BadRequestException({ code: 'CHALLENGE_IS_ACTIVE' });
    }

    const challengeIds = chain.challenges.map((c) => c.challenge.id);

    const [deletedChain] = await this.prisma.$transaction([
      this.prisma.$.challengeChain.delete({
        where: { id: chain.id },
        select: ChainResponse.prismaSelect(),
      }),
      this.prisma.$.storeChallenge.updateMany({
        where: { id: { in: challengeIds }, storeId: chain.storeId },
        data: { isChain: false },
      }),
    ]);

    return deletedChain;
  }

  public async getOneChain(chainId: string) {
    const chain = await this.prisma.$.challengeChain.findUnique({
      where: { id: chainId },
      select: ChainResponse.prismaSelect(),
    });

    if (!chain) {
      throw new BadRequestException({ code: 'CHALLENGE_NOT_FOUND' });
    }

    return chain;
  }

  public async getAllChains(query: ChallengesChainPaginateQuery) {
    return await this.prisma.$.challengeChain.findManyWithCount(
      { skip: query.skip ?? Prisma.skip, take: query.take },
      {
        where: {
          status: { in: query.statuses ?? Prisma.skip },
          type: WalletType.GENERAL,
        },
        orderBy: { createdAt: Prisma.SortOrder.desc },
        select: ChainResponse.prismaSelect(),
      },
    );
  }

  public async updateChainStatus(chainId: string, payload: UpdateStatusChainBody) {
    const chain = await this.prisma.$.challengeChain.findUnique({
      where: { id: chainId },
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
      await this.updateChallengeAdminStatusAction.updateChainStatus(chain, tx);

      return await tx.challengeChain.update({
        where: { id: chain.id },
        data: { status: payload.status },
        select: ChainResponse.prismaSelect(),
      });
    });
  }
}
