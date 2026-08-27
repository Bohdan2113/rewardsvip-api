import { flattenValidationErrors } from '@app/common/shared/utils/validate-error.util';
import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../../../libs/common/src';
import {
  ChallengeType,
  NotificationType,
  Prisma,
  StoreChallengeStatus,
  WalletType,
} from '../../../libs/common/src/prisma/.generated/client';
import { CreateChallengeBody } from '../dto/request/body/create-challenge.body';
import { UpdateChallengeBody } from '../dto/request/body/update-challenge.body';
import { ChallengesCommonQuery } from '../dto/request/query/challenges.query';
import { ChallengeResponse } from '../dto/response/challenge.response';
import { ChallengeUserResponse } from '../dto/response/challenge.user.response';
import { SystemTemplateResponse } from '../dto/response/template.response';
import { WagerFilterResponse } from '../dto/response/wager.filter.response';
import { ChallengeStrategyRegistry } from '../strategy/strategy.registry';
import { UpdateChallengeCreatorStatusAction } from './actions/update-challenge-status.creator.service';
import { ChallengesNotificationsService } from './challenges.notifications.service';

@Injectable()
export class ChallengesCreatorService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly challengeStrategyRegistry: ChallengeStrategyRegistry,
    private readonly updateChallengeCreatorStatusAction: UpdateChallengeCreatorStatusAction,
    private readonly challengesNotificationsService: ChallengesNotificationsService,
  ) {}

  public async createChallenge(user: Express.User, payload: CreateChallengeBody) {
    if (!user.store?.id) {
      throw new BadRequestException({ code: 'STORE_NOT_FOUND' });
    }

    const template = await this.prisma.$.challengeTemplate.findUnique({
      where: { id: payload.challengeTemplateId, serviceType: WalletType.STREAMER },
      select: SystemTemplateResponse.prismaSelect(),
    });

    if (!template) {
      throw new BadRequestException({ code: 'CHALLENGE_TEMPLATE_NOT_FOUND' });
    }

    if (payload.achievementsId) {
      await this.validateAchievement(user.id, payload.achievementsId);
    }

    const strategy = this.challengeStrategyRegistry.get(template.provider.name, template.provider.casinoProvider);
    const validate = await strategy.validate(payload);

    if (validate.length) {
      throw new BadRequestException(flattenValidationErrors(validate));
    }

    return await strategy.createChallenge(payload, user);
  }

  public async updateChallenge(user: Express.User, challengeId: string, payload: UpdateChallengeBody) {
    if (!user.store?.id) {
      throw new BadRequestException({ code: 'STORE_NOT_FOUND' });
    }

    const challenge = await this.prisma.$.storeChallenge.findFirst({
      select: {
        ...ChallengeResponse.prismaSelect(),
        _count: { select: { notifications: { where: { type: NotificationType.CHALLENGE_NEW } } } },
      },
      where: {
        id: challengeId,
        challengeTemplate: { serviceType: WalletType.STREAMER },
        store: { ownerId: user.id },
      },
    });

    if (!challenge) {
      throw new BadRequestException({ code: 'CHALLENGE_NOT_FOUND' });
    }

    payload.challengeTemplateId = challenge.challengeTemplate.id;

    if (payload.achievementsId) {
      await this.validateAchievement(user.id, payload.achievementsId);
    }

    const strategy = this.challengeStrategyRegistry.get(
      challenge.challengeTemplate.provider.name,
      challenge.challengeTemplate.provider.casinoProvider,
    );
    const validate = await strategy.validate(payload, { partial: true });

    if (validate.length) {
      throw new BadRequestException(flattenValidationErrors(validate));
    }

    return await this.prisma.$.$transaction(async (tx) => {
      const updatedChallenge = await strategy.updateChallenge(challengeId, payload);

      if (payload.status && challenge.status !== payload.status) {
        await this.updateChallengeCreatorStatusAction.updateStatus(user, updatedChallenge, tx);
      }
      if (updatedChallenge.status === StoreChallengeStatus.ACTIVE) {
        await this.challengesNotificationsService.sendChallengeNewNotification(updatedChallenge, tx);
      }

      return updatedChallenge;
    });
  }

  public async deleteChallenge(user: Express.User, challengeId: string) {
    if (!user.store?.id) {
      throw new BadRequestException({ code: 'STORE_NOT_FOUND' });
    }

    const challenge = await this.prisma.$.storeChallenge.findFirst({
      select: ChallengeResponse.prismaSelect(),
      where: {
        id: challengeId,
        challengeTemplate: { serviceType: WalletType.STREAMER },
        store: { ownerId: user.id },
      },
    });

    if (!challenge) {
      throw new BadRequestException({ code: 'CHALLENGE_NOT_FOUND' });
    }

    return await this.prisma.$.storeChallenge.delete({
      where: { id: challenge.id },
      select: ChallengeResponse.prismaSelect(),
    });
  }

  public async getOneChallenge(user: Express.User, challengeId: string) {
    if (!user.store?.id) {
      throw new BadRequestException({ code: 'STORE_NOT_FOUND' });
    }

    const challenge = await this.prisma.$.storeChallenge.findFirst({
      select: ChallengeResponse.prismaSelect(),
      where: {
        id: challengeId,
        challengeTemplate: { serviceType: WalletType.STREAMER },
        store: { ownerId: user.id },
      },
    });

    if (!challenge) {
      throw new BadRequestException({ code: 'CHALLENGE_NOT_FOUND' });
    }

    return challenge;
  }

  public async getAllChallenges(user: Express.User, query: ChallengesCommonQuery) {
    if (!user.store?.id) {
      throw new BadRequestException({ code: 'STORE_NOT_FOUND' });
    }

    const search: Prisma.StoreChallengeWhereInput[] = [
      { title: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } },
      { description: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } },
    ];

    return await this.prisma.$.storeChallenge.findManyWithCount(
      { skip: query.skip, take: query.take },
      {
        where: {
          type: { in: query.challengeTypes ?? Prisma.skip },
          storeId: user.store?.id ?? Prisma.skip,
          status: { in: query.statuses ?? Prisma.skip },
          challengeTemplate: {
            type: { in: query.types ?? Prisma.skip },
            checkType: { in: query.checkType ?? Prisma.skip },
            providerId: { in: query.providerIds ?? Prisma.skip },
          },
          isChain: query.isChain ?? Prisma.skip,
          OR: query.search ? search : Prisma.skip,
        },
        orderBy: { createdAt: Prisma.SortOrder.desc },
        select: ChallengeResponse.prismaSelect(),
      },
    );
  }

  public async getAllSubscriberChallenges(subscriberId: string, user: Express.User, query: ChallengesCommonQuery) {
    if (!user.store?.id) {
      throw new BadRequestException({ code: 'STORE_NOT_FOUND' });
    }

    const search: Prisma.StoreChallengeWhereInput[] = [
      { title: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } },
      { description: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } },
    ];

    return await this.prisma.$.storeChallenge.findManyWithCount(
      { skip: query.skip, take: query.take },
      {
        where: {
          type: { in: query.challengeTypes ?? Prisma.skip },
          storeId: user.store.id,
          status: { in: query.statuses ?? Prisma.skip },
          challengeTemplate: { type: { in: query.types ?? Prisma.skip } },
          isChain: query.isChain ?? Prisma.skip,
          AND: [
            { userChallenges: { some: { userId: subscriberId } } },
            {
              OR: query.search ? search : [],
            },
          ],
        },
        orderBy: { createdAt: Prisma.SortOrder.desc },
        select: ChallengeUserResponse.prismaSelect(subscriberId),
      },
    );
  }

  public async getAllWagerRewardFilter(user: Express.User) {
    if (!user.store?.id) {
      throw new BadRequestException({ code: 'STORE_NOT_FOUND' });
    }

    return await this.prisma.$.challengeProvider.findMany({
      where: {
        actionSupportedTypes: { has: ChallengeType.WAGER },
        templates: {
          some: {
            storeChallenge: { some: { storeId: user.store.id } },
          },
        },
      },
      select: WagerFilterResponse.prismaSelect(),
    });
  }

  public async validateAchievement(userId: string, achievementsId: string) {
    const achievement = await this.prisma.$.achievement.findUnique({
      where: { id: achievementsId, isDeleted: false, OR: [{ creatorId: userId }, { default: { not: null } }] },
    });
    if (!achievement) {
      throw new BadRequestException({ code: 'ACHIEVEMENT_NOT_FOUND' });
    }
  }
}
