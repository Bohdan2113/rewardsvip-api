import { StoreChallengeStatus } from '@app/common/prisma/.generated/enums';
import { flattenValidationErrors } from '@app/common/shared/utils/validate-error.util';
import { BadRequestException, Injectable } from '@nestjs/common';
import { UserCommonResponse } from 'src/auth/dto/responses/user.common.response';
import { PrismaService } from '../../../libs/common/src';
import { Prisma, WalletType } from '../../../libs/common/src/prisma/.generated/client';
import { CreateChallengeAdminBody } from '../dto/request/body/create-challenge-admin.body';
import { CreateChallengeBody } from '../dto/request/body/create-challenge.body';
import { UpdateChallengeBody } from '../dto/request/body/update-challenge.body';
import { ChallengesUserAdminQuery } from '../dto/request/query/challenges-admin.query';
import { ChallengesCommonQuery } from '../dto/request/query/challenges.query';
import { ChallengeResponse } from '../dto/response/challenge.response';
import { ChallengeUserResponse } from '../dto/response/challenge.user.response';
import { SystemTemplateResponse } from '../dto/response/template.response';
import { ChallengeStrategyRegistry } from '../strategy/strategy.registry';
import { UpdateChallengeAdminStatusAction } from './actions/update-challenge-status.admin.service';
import { UpdateChallengeCreatorStatusAction } from './actions/update-challenge-status.creator.service';
import { ChallengesCreatorService } from './challenges-creator.service';

@Injectable()
export class ChallengesAdminService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly challengeStrategyRegistry: ChallengeStrategyRegistry,
    private readonly updateChallengeAdminStatusAction: UpdateChallengeAdminStatusAction,
    private readonly updateChallengeCreatorStatusAction: UpdateChallengeCreatorStatusAction,
    private readonly challengesCreatorService: ChallengesCreatorService,
  ) {}

  public async createAdminChallenge(user: Express.User, payload: CreateChallengeAdminBody) {
    const template = await this.prisma.$.challengeTemplate.findUnique({
      where: { id: payload.challengeTemplateId, serviceType: WalletType.GENERAL },
      select: SystemTemplateResponse.prismaSelect(),
    });

    if (!template) {
      throw new BadRequestException({ code: 'CHALLENGE_TEMPLATE_NOT_FOUND' });
    }

    const strategy = this.challengeStrategyRegistry.get(template.provider.name, template.provider.casinoProvider);
    const validate = await strategy.validate(payload);

    if (validate.length) {
      throw new BadRequestException(flattenValidationErrors(validate));
    }

    return await strategy.createAdminChallenge(payload, user);
  }

  public async createCreatorStoreChallenge(creatorId: string, payload: CreateChallengeBody) {
    const creator = await this.prisma.$.user.findUnique({
      select: UserCommonResponse.prismaSelect(),
      where: { id: creatorId },
    });

    if (!creator) {
      throw new BadRequestException({ code: 'CREATOR_NOT_FOUND' });
    }

    const template = await this.prisma.$.challengeTemplate.findUnique({
      where: { id: payload.challengeTemplateId, serviceType: WalletType.STREAMER },
      select: SystemTemplateResponse.prismaSelect(),
    });

    if (!template) {
      throw new BadRequestException({ code: 'CHALLENGE_TEMPLATE_NOT_FOUND' });
    }

    if (payload.achievementsId) {
      await this.challengesCreatorService.validateAchievement(creatorId, payload.achievementsId);
    }

    const strategy = this.challengeStrategyRegistry.get(template.provider.name, template.provider.casinoProvider);
    const validate = await strategy.validate(payload);

    if (validate.length) {
      throw new BadRequestException(flattenValidationErrors(validate));
    }

    return await this.prisma.$.$transaction(async (tx) => {
      return await strategy.createChallenge(payload, creator, tx);
    });
  }

  public async updateChallenge(challengeId: string, payload: UpdateChallengeBody) {
    const challenge = await this.prisma.$.storeChallenge.findFirst({
      select: {
        ...ChallengeResponse.prismaSelect(),
        store: { select: { owner: { select: UserCommonResponse.prismaSelect() } } },
      },
      where: { id: challengeId },
    });

    if (!challenge) {
      throw new BadRequestException({ code: 'CHALLENGE_NOT_FOUND' });
    }

    payload.challengeTemplateId = challenge.challengeTemplate.id;

    if (payload.achievementsId) {
      await this.challengesCreatorService.validateAchievement(challenge.store.owner!.id, payload.achievementsId);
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
        const updateStatusService =
          updatedChallenge.challengeTemplate.serviceType == WalletType.STREAMER
            ? this.updateChallengeCreatorStatusAction
            : this.updateChallengeAdminStatusAction;

        await updateStatusService.updateStatus(challenge.store.owner!, updatedChallenge, tx);
      }

      return updatedChallenge;
    });
  }

  public async deleteChallenge(challengeId: string) {
    const challenge = await this.prisma.$.storeChallenge.findFirst({
      where: { id: challengeId },
      select: ChallengeResponse.prismaSelect(),
    });

    if (!challenge) {
      throw new BadRequestException({ code: 'CHALLENGE_NOT_FOUND' });
    }

    if (challenge.status === StoreChallengeStatus.ACTIVE) {
      throw new BadRequestException({ code: 'CHALLENGE_IS_ACTIVE' });
    }

    return await this.prisma.$.storeChallenge.delete({
      where: { id: challenge.id },
      select: ChallengeResponse.prismaSelect(),
    });
  }

  public async getOneChallenge(challengeId: string) {
    const challenge = await this.prisma.$.storeChallenge.findFirst({
      where: { id: challengeId },
      select: ChallengeResponse.prismaSelect(),
    });

    if (!challenge) {
      throw new BadRequestException({ code: 'CHALLENGE_NOT_FOUND' });
    }

    return challenge;
  }

  public async getAllChallenges(query: ChallengesCommonQuery) {
    const search: Prisma.StoreChallengeWhereInput[] = [
      { title: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } },
      { description: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } },
    ];

    return await this.prisma.$.storeChallenge.findManyWithCount(
      { skip: query.skip, take: query.take },
      {
        where: {
          challengeTemplate: {
            serviceType: WalletType.GENERAL,
            type: { in: query.types ?? Prisma.skip },
            checkType: { in: query.checkType ?? Prisma.skip },
          },
          provider: { id: { in: query.providerIds ?? Prisma.skip } },
          status: { in: query.statuses ?? Prisma.skip },
          type: { in: query.challengeTypes ?? Prisma.skip },
          isChain: query.isChain ?? Prisma.skip,
          OR: query.search ? search : Prisma.skip,
        },
        orderBy: { createdAt: Prisma.SortOrder.desc },
        select: ChallengeResponse.prismaSelect(),
      },
    );
  }

  public async getAllUserChallenges(creatorId: string, userId: string, query: ChallengesUserAdminQuery) {
    return await this.prisma.$.storeChallenge.findManyWithCount(
      { skip: query.skip, take: query.take },
      {
        where: {
          OR: [
            { userChallenges: { none: { userId } } },
            { userChallenges: { some: { userId, status: { in: query.progressStatus ?? Prisma.skip } } } },
          ],
          challengeTemplate: {
            type: { in: query.types ?? Prisma.skip },
            provider: { id: { in: query.providerIds ?? Prisma.skip } },
          },
          type: { in: query.challengeType ?? Prisma.skip },
          store: { ownerId: creatorId },
          status: StoreChallengeStatus.ACTIVE,
          isChain: false,
        },
        orderBy: { createdAt: Prisma.SortOrder.desc },
        select: ChallengeUserResponse.prismaSelect(userId),
      },
    );
  }

  public async getAllCreatorChallenges(creatorId: string, query: ChallengesCommonQuery) {
    const search: Prisma.StoreChallengeWhereInput[] = [
      { title: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } },
      { description: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } },
    ];

    return await this.prisma.$.storeChallenge.findManyWithCount(
      { skip: query.skip, take: query.take },
      {
        where: {
          status: { in: query.statuses ?? Prisma.skip },
          type: { in: query.challengeTypes ?? Prisma.skip },
          isChain: query.isChain ?? Prisma.skip,
          AND: [
            { store: { ownerId: creatorId } },
            {
              OR: query.search ? search : [],
            },
          ],
        },
        orderBy: { createdAt: Prisma.SortOrder.desc },
        select: ChallengeResponse.prismaSelect(),
      },
    );
  }
}
