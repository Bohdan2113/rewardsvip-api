import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../../../libs/common/src';
import { Prisma } from '../../../libs/common/src/prisma/.generated/client';
import { PaginatedResponseShape } from '../../../libs/common/src/shared/dto/response/paginated.response';
import { UpdateSubscriptionUserBody } from '../dto/requests/body/update-subscription.user.body';
import {
  FindSubscriptionsUserQuery,
  FindSubscriptionsUserQuerySort,
} from '../dto/requests/query/find-subscriptions.user.query';
import { SubscriptionStatisticCreatorResponse } from '../dto/responses/subscription-statistic.creator.response';
import { SubscriptionUserResponse } from '../dto/responses/subscription.user.response';

@Injectable()
export class SubscriptionsUserService {
  constructor(private readonly prisma: PrismaService) {}

  public async findSubscriptions(
    userId: string,
    query: FindSubscriptionsUserQuery,
  ): Promise<PaginatedResponseShape<SubscriptionUserResponse>> {
    const search: Prisma.SubscriptionWhereInput[] = [
      {
        subscribedTo: {
          OR: [
            { username: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } },
            { settings: { siteTitle: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } } },
          ],
        },
      },
    ];

    const where: Prisma.SubscriptionFindManyArgs['where'] = {
      subscriberId: userId,
      OR: query.search ? search : Prisma.skip,
      referrals: query.casinos ? { some: { providerId: { in: query.casinos } } } : Prisma.skip,
      subscriber: query.providers ? { oauthTokens: { some: { provider: { in: query.providers } } } } : Prisma.skip,
    };

    const order: Record<FindSubscriptionsUserQuerySort, Prisma.SubscriptionOrderByWithRelationInput> = {
      [FindSubscriptionsUserQuerySort.ID]: { id: query.sortOrder },
      [FindSubscriptionsUserQuerySort.ORDER]: { order: query.sortOrder },
      [FindSubscriptionsUserQuerySort.USERNAME]: { subscriber: { username: query.sortOrder } },
      [FindSubscriptionsUserQuerySort.CREATED_AT]: { createdAt: query.sortOrder },
    };

    return this.prisma.$.subscription.findManyWithCount(
      { skip: query.skip, take: query.take },
      { select: SubscriptionUserResponse.prismaSelect(), orderBy: order[query.sort], where: where },
    );
  }

  public async findSubscription(userId: string, subscriptionId: string): Promise<SubscriptionUserResponse> {
    const subscription = await this.prisma.$.subscription.findUnique({
      select: SubscriptionUserResponse.prismaSelect(),
      where: { id: subscriptionId, subscriberId: userId },
    });

    if (!subscription) {
      throw new BadRequestException({ code: 'SUBSCRIPTION_NOT_FOUND' });
    }

    return subscription;
  }

  public async updateSubscription(
    userId: string,
    subscriptionId: string,
    body: UpdateSubscriptionUserBody,
  ): Promise<SubscriptionUserResponse> {
    const subscription = await this.prisma.$.subscription.findUnique({
      select: { id: true, order: true },
      where: { id: subscriptionId, subscriberId: userId },
    });

    if (!subscription) {
      throw new BadRequestException({ code: 'SUBSCRIPTION_NOT_FOUND' });
    }

    return await this.prisma.$.$transaction(async (tx) => {
      if (typeof body.order === 'number' && body.order < subscription.order) {
        await tx.subscription.updateMany({
          where: { subscriberId: userId, order: { gte: body.order, lt: subscription.order } },
          data: { order: { increment: 1 } },
        });
      }
      if (typeof body.order === 'number' && body.order > subscription.order) {
        await tx.subscription.updateMany({
          where: { subscriberId: userId, order: { lte: body.order, gt: subscription.order } },
          data: { order: { decrement: 1 } },
        });
      }

      return await tx.subscription.update({
        select: SubscriptionUserResponse.prismaSelect(),
        where: { id: subscription.id },
        data: { order: body.order ?? Prisma.skip },
      });
    });
  }

  public async findSubscriptionStatistics(
    userId: string,
    subscriptionId: string,
  ): Promise<SubscriptionStatisticCreatorResponse> {
    const statistic = await this.prisma.$.subscriptionStatistic.findFirst({
      select: SubscriptionStatisticCreatorResponse.prismaSelect(),
      where: { subscription: { id: subscriptionId, subscriberId: userId } },
    });

    if (!statistic) {
      throw new BadRequestException({ code: 'SUBSCRIPTION_NOT_FOUND' });
    }

    return statistic;
  }
}
