import {
  ChallengeStatus,
  ChallengeType,
  StoreChallengeStatus,
  StoreStatus,
  UserRole,
} from '@app/common/prisma/.generated/enums';
import { ChallengeChainWhereInput, StoreChallengeWhereInput } from '@app/common/prisma/.generated/models';
import { PaginatedQuery } from '@app/common/shared/dto/requests/query/paginated.query';
import { Injectable } from '@nestjs/common';
import { Decimal } from '@prisma/client/runtime/client';
import { DateTime } from 'luxon';
import { UserPublicResponse } from 'src/users/dto/responses/user.public.response';
import { PrismaService } from '../../../libs/common/src';
import { Prisma } from '../../../libs/common/src/prisma/.generated/client';
import { ChallengesUserQuery } from '../dto/request/query/challenges-user.query';
import { ChainResponse } from '../dto/response/chain/chain.response';
import { ChallengeResponse } from '../dto/response/challenge.response';
import { WagerFilterResponse } from '../dto/response/wager.filter.response';

@Injectable()
export class ChallengesPublicService {
  constructor(private readonly prisma: PrismaService) {}

  public async getAllChallenges(slug: string, query: ChallengesUserQuery) {
    const where = {
      store: {
        status: StoreStatus.ACTIVE,
        owner: {
          settings: { siteSlug: slug, maintanceMode: false },
          roles: { has: UserRole.CREATOR },
          isApproved: true,
          isDeleted: false,
        },
      },
      type: { in: query.challengeType ?? Prisma.skip },
      status: StoreChallengeStatus.ACTIVE,
      isDeleted: false,
      isChain: false,
      challengeTemplate: {
        isDisabled: false,
        type: { in: query.types ?? Prisma.skip },
        providerId: { in: query.providerIds ?? Prisma.skip },
      },
    } satisfies StoreChallengeWhereInput;

    return await this.prisma.$.storeChallenge.findManyWithCount(
      { skip: query.skip, take: query.take },
      {
        where,
        orderBy: { createdAt: Prisma.SortOrder.desc },
        select: ChallengeResponse.prismaSelect(),
      },
    );
  }

  public async getAllWagerRewardFilter(slug: string) {
    return await this.prisma.$.challengeProvider.findMany({
      where: {
        actionSupportedTypes: { has: ChallengeType.WAGER },
        templates: {
          some: {
            isDisabled: false,
            storeChallenge: {
              some: {
                status: StoreChallengeStatus.ACTIVE,
                isDeleted: false,
                store: {
                  status: StoreStatus.ACTIVE,
                  owner: {
                    settings: { siteSlug: slug, maintanceMode: false },
                    roles: { has: UserRole.CREATOR },
                    isApproved: true,
                    isDeleted: false,
                  },
                },
              },
            },
          },
        },
      },
      select: WagerFilterResponse.prismaSelect(),
    });
  }

  public async getAllChains(slug: string, query: PaginatedQuery) {
    const where = {
      status: StoreChallengeStatus.ACTIVE,
      store: {
        status: StoreStatus.ACTIVE,
        owner: {
          settings: { siteSlug: slug, maintanceMode: false },
          roles: { has: UserRole.CREATOR },
          isApproved: true,
          isDeleted: false,
        },
      },
    } satisfies ChallengeChainWhereInput;

    return await this.prisma.$.challengeChain.findManyWithCount(
      { skip: query.skip ?? Prisma.skip, take: query.take },
      {
        where,
        orderBy: { createdAt: Prisma.SortOrder.desc },
        select: ChainResponse.prismaSelect(),
      },
    );
  }

  public async getCompletedTop() {
    const [totalTopClaims, dailyTopClaims, totalPoints, dailyPoints] = await Promise.all([
      this.prisma.$.userChallengeProgress.findMany({
        take: 100,
        where: {
          user: { isDeleted: false, isDeveloper: false },
          status: ChallengeStatus.COMPLETED,
          storeChallenge: {
            status: StoreChallengeStatus.ACTIVE,
            isDeleted: false,
            challengeTemplate: { isDisabled: false },
            store: { status: StoreStatus.ACTIVE },
          },
        },
        orderBy: { storeChallenge: { rewardAmount: Prisma.SortOrder.desc } },
        select: {
          user: { select: UserPublicResponse.prismaSelect() },
          storeChallenge: { select: ChallengeResponse.prismaSelect() },
        },
      }),
      this.prisma.$.userChallengeProgress.findMany({
        take: 100,
        where: {
          user: { isDeleted: false, isDeveloper: false },
          status: ChallengeStatus.COMPLETED,
          completedAt: { gte: DateTime.now().startOf('day').toJSDate() },
          storeChallenge: {
            status: StoreChallengeStatus.ACTIVE,
            isDeleted: false,
            challengeTemplate: { isDisabled: false },
            store: { status: StoreStatus.ACTIVE },
          },
        },
        orderBy: { storeChallenge: { rewardAmount: Prisma.SortOrder.desc } },
        select: {
          user: { select: UserPublicResponse.prismaSelect() },
          storeChallenge: { select: ChallengeResponse.prismaSelect() },
        },
      }),
      // FIXME: optimize request
      this.prisma.$.userChallengeProgress.findMany({
        take: 1000,
        where: {
          user: { isDeleted: false, isDeveloper: false },
          status: ChallengeStatus.COMPLETED,
          storeChallenge: {
            status: StoreChallengeStatus.ACTIVE,
            isDeleted: false,
            challengeTemplate: { isDisabled: false },
            store: { status: StoreStatus.ACTIVE },
          },
        },
        include: { storeChallenge: { select: { rewardAmount: true } } },
      }),
      this.prisma.$.userChallengeProgress.findMany({
        take: 1000,
        where: {
          user: { isDeleted: false, isDeveloper: false },
          status: ChallengeStatus.COMPLETED,
          completedAt: { gte: DateTime.now().startOf('day').toJSDate() },
          storeChallenge: {
            status: StoreChallengeStatus.ACTIVE,
            isDeleted: false,
            challengeTemplate: { isDisabled: false },
            store: { status: StoreStatus.ACTIVE },
          },
        },
        include: { storeChallenge: { select: { rewardAmount: true } } },
      }),
    ]);

    return {
      totalTopClaims: totalTopClaims,
      dailyTopClaims: dailyTopClaims,

      totalEarned: Decimal.sum(...totalPoints.map((challenge) => challenge.storeChallenge.rewardAmount), 0),
      dailyEarned: Decimal.sum(...dailyPoints.map((challenge) => challenge.storeChallenge.rewardAmount), 0),
    };
  }
}
