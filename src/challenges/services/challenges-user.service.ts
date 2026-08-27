import {
  ChallengeStatus,
  ChallengeType,
  StoreChallengeStatus,
  StoreStatus,
  TransactionTag,
  TransactionType,
  UserRole,
  WalletType,
} from '@app/common/prisma/.generated/enums';
import { Decimal } from '@app/common/prisma/.generated/internal/prismaNamespace';
import { flattenValidationErrors } from '@app/common/shared/utils/validate-error.util';
import { BadRequestException, Injectable } from '@nestjs/common';
import { DateTime } from 'luxon';
import { MurLock } from 'murlock';
import { AchievementsCommonService } from 'src/achievements/services/achievements.common.service';
import { TransactionCommonService } from 'src/transactions/services/transaction.common.service';
import { PrismaService } from '../../../libs/common/src';
import { Prisma } from '../../../libs/common/src/prisma/.generated/client';
import { SupportTicketsCreatorService } from '../../support-tickets/services/support-tickets.creator.service';
import { BaseReviewBody } from '../dto/request/body/review/base-review.body';
import { ChallengesUserQuery } from '../dto/request/query/challenges-user.query';
import { ChallengeUserResponse } from '../dto/response/challenge.user.response';
import { UserChallengeSystemProgressResponse } from '../dto/response/user-challenge-progress.response';
import { WagerFilterResponse } from '../dto/response/wager.filter.response';
import { ChallengeStrategyRegistry } from '../strategy/strategy.registry';
import { ChallengesNotificationsService } from './challenges.notifications.service';

@Injectable()
export class ChallengesUserService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly challengeStrategyRegistry: ChallengeStrategyRegistry,
    private readonly achievementsService: AchievementsCommonService,
    private readonly challengesNotificationsService: ChallengesNotificationsService,
    private readonly transaction: TransactionCommonService,
    private readonly supportTicketsService: SupportTicketsCreatorService,
  ) {}

  public async getAllChallenges(creatorSlug: string, userId: string, query: ChallengesUserQuery) {
    return await this.prisma.$.storeChallenge.findManyWithCount(
      { skip: query.skip, take: query.take },
      {
        where: {
          OR: [
            { userChallenges: { none: { userId } } },
            { userChallenges: { some: { userId, status: { in: query.progressStatus ?? Prisma.skip } } } },
          ],
          challengeTemplate: {
            isDisabled: false,
            type: { in: query.types ?? Prisma.skip },
            providerId: { in: query.providerIds ?? Prisma.skip },
          },
          type: { in: query.challengeType ?? Prisma.skip },
          store: {
            status: StoreStatus.ACTIVE,
            owner: {
              settings: { siteSlug: creatorSlug, maintanceMode: false },
              roles: { has: UserRole.CREATOR },
              isApproved: true,
              isDeleted: false,
            },
          },
          status: StoreChallengeStatus.ACTIVE,
          isDeleted: false,
          isChain: false,
        },
        orderBy: { createdAt: Prisma.SortOrder.desc },
        select: ChallengeUserResponse.prismaSelect(userId),
      },
    );
  }

  public async getOneChallenge(user: Express.User, challengeId: string) {
    const challenge = await this.prisma.$.storeChallenge.findFirst({
      select: ChallengeUserResponse.prismaSelect(user.id),
      where: {
        id: challengeId,
        status: StoreChallengeStatus.ACTIVE,
        isDeleted: false,
        challengeTemplate: { serviceType: WalletType.STREAMER, isDisabled: false },
        store: {
          status: StoreStatus.ACTIVE,
          owner: {
            roles: { has: UserRole.CREATOR },
            isApproved: true,
            isDeleted: false,
            settings: { maintanceMode: false },
          },
        },
      },
    });

    if (!challenge) {
      throw new BadRequestException({ code: 'CHALLENGE_NOT_FOUND' });
    }

    return challenge;
  }

  public async getAllWagerRewardFilter(creatorSlug: string) {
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
                    settings: { siteSlug: creatorSlug, maintanceMode: false },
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

  public async getAllGeneralChallenges(userId: string, query: ChallengesUserQuery) {
    return await this.prisma.$.storeChallenge.findManyWithCount(
      { skip: query.skip, take: query.take },
      {
        where: {
          store: { type: WalletType.GENERAL, status: StoreStatus.ACTIVE },
          isChain: false,
          status: StoreChallengeStatus.ACTIVE,
          isDeleted: false,
          challengeTemplate: {
            isDisabled: false,
            type: { in: query.types ?? Prisma.skip },
            provider: { id: { in: query.providerIds ?? Prisma.skip } },
          },
        },
        orderBy: { createdAt: Prisma.SortOrder.desc },
        select: ChallengeUserResponse.prismaSelect(userId),
      },
    );
  }

  @MurLock(5000, 'challenges-review', 'user.id', 'payload.challengeProgressId')
  public async sendForReview(user: Express.User, payload: BaseReviewBody) {
    const challengeProgress = await this.prisma.$.userChallengeProgress.findUnique({
      where: { id: payload.challengeProgressId, userId: user.id },
      select: UserChallengeSystemProgressResponse.prismaSelect(),
    });

    if (!challengeProgress) {
      throw new BadRequestException({ code: 'CHALLENGE_PROGRESS_NOT_FOUND' });
    }

    if (challengeProgress.status === ChallengeStatus.COMPLETED) {
      throw new BadRequestException({ code: 'CHALLENGE_IS_COMPLETED' });
    }

    const strategy = this.challengeStrategyRegistry.get(
      challengeProgress.storeChallenge.challengeTemplate.provider.name,
      challengeProgress.storeChallenge.challengeTemplate.provider.casinoProvider,
    );
    const validate = await strategy.validateReview(
      payload,
      challengeProgress.storeChallenge.challengeTemplate.checkType,
    );

    if (validate.length) {
      throw new BadRequestException(flattenValidationErrors(validate));
    }

    return await strategy.reviewProgress(user, payload, challengeProgress);
  }

  @MurLock(5000, 'challenges-claim', 'progressId')
  public async claimReward(user: Express.User, progressId: string) {
    const progress = await this.prisma.$.userChallengeProgress.findUnique({
      where: { id: progressId, userId: user.id },
      select: UserChallengeSystemProgressResponse.prismaSelect(),
    });

    if (!progress) {
      throw new BadRequestException({ code: 'CHALLENGE_PROGRESS_NOT_FOUND' });
    }

    if (progress.status === ChallengeStatus.COMPLETED) {
      throw new BadRequestException({ code: 'CHALLENGE_IS_COMPLETED' });
    }

    if (progress.status !== ChallengeStatus.CAN_REWARD) {
      throw new BadRequestException({ code: 'CHALLENGE_NOT_COMPLETED' });
    }

    const progressResponse = await this.prisma.$.$transaction(async (tx) => {
      await this.transaction.createWalletTransaction(
        {
          amount: new Decimal(progress.storeChallenge.rewardAmount),
          type: TransactionType.CREDIT,
          tag: TransactionTag.CHALLENGE,
          userChallengeProgressId: progress.id,
        },
        { userId: progress.userId, storeId: progress.storeChallenge.storeId, type: WalletType.STREAMER },
        tx,
      );

      if (progress.storeChallenge.achievements) {
        await this.achievementsService.giveAnAchievement(progress.userId, progress.storeChallenge.achievements.id, tx);
      }

      if (progress.storeChallenge.cashBonus) {
        const ticket = await this.supportTicketsService.createTicket(
          progress.storeChallenge.store.ownerId!,
          {
            userId: progress.userId,
            title: `Challenge reward claimed`,
            message: 'You claim challenge prize. Our manager will contact you to clarify the details.',
          },
          tx,
        );

        await tx.userChallengeProgress.updateMany({
          where: { id: progress.id },
          data: { supportTicketId: ticket.id },
        });
      }

      const userProgress = await tx.userChallengeProgress.update({
        where: { id: progress.id },
        data: { status: ChallengeStatus.COMPLETED, completedAt: DateTime.now().toJSDate() },
        select: UserChallengeSystemProgressResponse.prismaSelect(),
      });

      await this.challengesNotificationsService.sendChallengeCompleteNotification(userProgress, tx);

      const { storeChallenge, ...rest } = userProgress;

      return rest;
    });

    return progressResponse;
  }
}
