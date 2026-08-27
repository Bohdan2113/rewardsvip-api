import { ChallengeStatus, CheckType, Prisma } from '@app/common/prisma/.generated/client';
import { BadRequestException, Injectable } from '@nestjs/common';
import { ChallengeProgressHistoryReviewsCreatorQuery } from 'src/challenges/dto/request/query/challenge-progress-history-reviews.creator.query';
import { PrismaService } from '../../../libs/common/src';
import { UserChallengeProgressReviewResponse } from '../dto/response/user-challenge-progress-review.response';
import {
  UserChallengeProgressResponse,
  UserChallengeSystemProgressResponse,
} from '../dto/response/user-challenge-progress.response';
import { ChallengesNotificationsService } from './challenges.notifications.service';

@Injectable()
export class ChallengesCreatorReviewService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly challengesNotificationsService: ChallengesNotificationsService,
  ) {}

  public async getAllChallengesForReview(user: Express.User, query: ChallengeProgressHistoryReviewsCreatorQuery) {
    if (!user.store?.id) {
      throw new BadRequestException({ code: 'STORE_NOT_FOUND' });
    }

    const search: Prisma.UserChallengeProgressWhereInput[] = [
      { user: { username: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } } },
      {
        storeChallenge: {
          OR: [
            { title: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } },
            { challengeTemplate: { title: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } } },
          ],
        },
      },
    ];

    return await this.prisma.$.userChallengeProgress.findManyWithCount(
      { skip: query.skip, take: query.take },
      {
        select: UserChallengeProgressReviewResponse.prismaSelect(),
        orderBy: { createdAt: Prisma.SortOrder.desc },
        where: {
          OR: query.search ? search : Prisma.skip,
          status: { in: query.statuses ?? Prisma.skip },
          storeChallenge: {
            store: { ownerId: user.id },
            id: { in: query.challengeIds ?? Prisma.skip },
            type: { in: query.challengeTypes ?? Prisma.skip },
            challengeTemplate: { type: { in: query.types ?? Prisma.skip }, checkType: CheckType.MANUAL },
          },
        },
      },
    );
  }

  public async acceptChallenge(progressId: string, user: Express.User) {
    const progress = await this.prisma.$.userChallengeProgress.findUnique({
      select: UserChallengeSystemProgressResponse.prismaSelect(),
      where: {
        id: progressId,
        storeChallenge: { store: { ownerId: user.id }, challengeTemplate: { checkType: CheckType.MANUAL } },
      },
    });

    if (!progress) {
      throw new BadRequestException({ code: 'CHALLENGE_PROGRESS_NOT_FOUND' });
    }
    if (progress.status !== ChallengeStatus.PENDING) {
      throw new BadRequestException({ code: 'CHALLENGE_PROGRESS_NOT_PENDING_REVIEW' });
    }

    return await this.prisma.$.$transaction(async (tx) => {
      const challenge = await tx.userChallengeProgress.update({
        where: { id: progress.id },
        data: { status: ChallengeStatus.CAN_REWARD },
        select: UserChallengeProgressResponse.prismaSelect(),
      });

      await this.challengesNotificationsService.sendChallengeCanRewardNotifications([challenge.id], tx);

      return challenge;
    });
  }

  public async declineChallenge(progressId: string, user: Express.User) {
    const progress = await this.prisma.$.userChallengeProgress.findUnique({
      select: UserChallengeSystemProgressResponse.prismaSelect(),
      where: {
        id: progressId,
        storeChallenge: { store: { ownerId: user.id }, challengeTemplate: { checkType: CheckType.MANUAL } },
      },
    });

    if (!progress) {
      throw new BadRequestException({ code: 'CHALLENGE_PROGRESS_NOT_FOUND' });
    }
    if (progress.status !== ChallengeStatus.PENDING) {
      throw new BadRequestException({ code: 'CHALLENGE_PROGRESS_NOT_PENDING_REVIEW' });
    }

    return await this.prisma.$.$transaction(async (tx) => {
      const progressResponse = await tx.userChallengeProgress.update({
        select: UserChallengeSystemProgressResponse.prismaSelect(),
        where: { id: progress.id },
        data: { status: ChallengeStatus.IN_PROCESS },
      });

      await this.challengesNotificationsService.sendChallengeDeclineNotification(progressResponse, tx);

      const { storeChallenge, ...rest } = progressResponse;
      return rest;
    });
  }
}
