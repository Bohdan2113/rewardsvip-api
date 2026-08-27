import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../libs/common/src';
import { Prisma } from '../../../../libs/common/src/prisma/.generated/client';
import { PaginatedResponseShape } from '../../../../libs/common/src/shared/dto/response/paginated.response';
import { FindReferralsCreatorQuerySort } from '../../dto/requests/query/find-referrals.creator.query';
import { FindReferralsUserQuery } from '../../dto/requests/query/find-referrals.user.query';
import { SubscriptionReferralUserResponse } from '../../dto/responses/subscription-referral.user.response';

@Injectable()
export class CasinosReferralsUserService {
  constructor(private readonly prisma: PrismaService) {}

  public async findAllReferrals(
    userId: string,
    query: FindReferralsUserQuery,
  ): Promise<PaginatedResponseShape<SubscriptionReferralUserResponse>> {
    const search: Prisma.SubscriptionReferralWhereInput[] = [
      { casinoUsername: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } },
      {
        subscription: {
          subscribedTo: {
            OR: [
              { username: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } },
              { settings: { siteTitle: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } } },
            ],
          },
        },
      },
    ];

    const where: Prisma.SubscriptionReferralFindManyArgs['where'] = {
      OR: query.search ? search : Prisma.skip,
      status: { in: query.statuses ?? Prisma.skip },
      providerId: { in: query.casinos ?? Prisma.skip },
      subscription: {
        subscriberId: userId,
        subscribedToId: { in: query.creatorIds ?? Prisma.skip },
      },
    };

    const order: Record<FindReferralsCreatorQuerySort, Prisma.SubscriptionReferralOrderByWithRelationInput> = {
      [FindReferralsCreatorQuerySort.USERNAME]: { subscription: { subscribedTo: { username: query.sortOrder } } },
      [FindReferralsCreatorQuerySort.STATUS]: { status: query.sortOrder },
      [FindReferralsCreatorQuerySort.CREATED_AT]: { createdAt: query.sortOrder },
      [FindReferralsCreatorQuerySort.UPDATED_AT]: { updatedAt: query.sortOrder },
    };

    return await this.prisma.$.subscriptionReferral.findManyWithCount(
      { skip: query.skip, take: query.take },
      { where, orderBy: order[query.sort], select: SubscriptionReferralUserResponse.prismaSelect() },
    );
  }

  public async findOneReferral(userId: string, connectionId: string): Promise<SubscriptionReferralUserResponse> {
    const referral = await this.prisma.$.subscriptionReferral.findFirst({
      where: { id: connectionId, subscription: { subscriberId: userId } },
      select: SubscriptionReferralUserResponse.prismaSelect(),
    });

    if (!referral) {
      throw new BadRequestException({ code: 'SUBSCRIPTION_REFFERAL_NOT_FOUND' });
    }

    return referral;
  }

  public async deleteOneReferral(userId: string, connectionId: string): Promise<SubscriptionReferralUserResponse> {
    const referral = await this.prisma.$.subscriptionReferral.findFirst({
      select: { id: true, status: true },
      where: { id: connectionId, subscription: { subscriberId: userId } },
    });

    if (!referral) {
      throw new BadRequestException({ code: 'SUBSCRIPTION_REFFERAL_NOT_FOUND' });
    }

    return await this.prisma.$.subscriptionReferral.delete({
      select: SubscriptionReferralUserResponse.prismaSelect(),
      where: { id: referral.id },
    });
  }
}
