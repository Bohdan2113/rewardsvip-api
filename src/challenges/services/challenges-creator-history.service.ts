import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../../../libs/common/src';
import { ChallengeStatus, Prisma } from '../../../libs/common/src/prisma/.generated/client';
import { UpdateChallengePayoutStatusBody } from '../dto/request/body/update-challenge-payout-status.body';
import { ChallengeProgressHistoryCreatorQuery } from '../dto/request/query/challenge-progress-history.creator.query';
import { ChallengeHistoryCreatorResponse } from '../dto/response/challenge.history.creator.response';

@Injectable()
export class ChallengesProgressHistoryCreatorService {
  constructor(private readonly prisma: PrismaService) {}

  public async getAllProgressChallenges(creatorId: string, query: ChallengeProgressHistoryCreatorQuery) {
    const search: Prisma.UserChallengeProgressWhereInput[] = [
      {
        user: {
          OR: [
            { username: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } },
            { settings: { siteTitle: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } } },
          ],
        },
      },
      {
        storeChallenge: {
          challengeTemplate: {
            provider: { casinoProvider: { name: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } } },
          },
        },
      },
    ];

    const payoutFilter: Prisma.UserChallengeProgressWhereInput = {
      storeChallenge: { cashBonus: { not: null } },
      statusPayment: { in: query.statusesPayment ?? Prisma.skip },
      status: { in: [ChallengeStatus.COMPLETED, ChallengeStatus.ARCHIVED] },
    };

    const where: Prisma.UserChallengeProgressWhereInput = {
      AND: query.statusesPayment ? payoutFilter : Prisma.skip,
      OR: typeof query.search === 'string' ? search : Prisma.skip,
      status: query.status ?? Prisma.skip,
      storeChallenge: {
        store: { ownerId: creatorId },
        type: { in: query.challengeTypes ?? Prisma.skip },
        challengeTemplate: { type: { in: query.types ?? Prisma.skip } },
      },
    };

    return await this.prisma.$.userChallengeProgress.findManyWithCount(
      { skip: query.skip, take: query.take },
      {
        where: where,
        orderBy: { createdAt: Prisma.SortOrder.desc },
        select: ChallengeHistoryCreatorResponse.prismaSelect(),
      },
    );
  }

  public async changeCashPayoutStatus(
    creatorId: string,
    progressChallengeId: string,
    body: UpdateChallengePayoutStatusBody,
  ) {
    const progress = await this.prisma.$.userChallengeProgress.findFirst({
      select: { id: true },
      where: {
        id: progressChallengeId,
        storeChallenge: { store: { ownerId: creatorId } },
      },
    });

    if (!progress) {
      throw new BadRequestException({ code: 'CHALLENGE_NOT_FOUND' });
    }

    return await this.prisma.$.userChallengeProgress.update({
      select: ChallengeHistoryCreatorResponse.prismaSelect(),
      where: { id: progress.id },
      data: {
        statusPayment: body.statusPayment,
        prizeAddress: body.prizeAddress ?? Prisma.skip,
        prizeTransaction: body.prizeTransaction ?? Prisma.skip,
      },
    });
  }
}
