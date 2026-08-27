import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../../../libs/common/src';
import { Prisma } from '../../../libs/common/src/prisma/.generated/client';
import { PaginatedResponseShape } from '../../../libs/common/src/shared/dto/response/paginated.response';
import {
  FindSubscriptionsCreatorQuery,
  FindSubscriptionsCreatorQuerySort,
} from '../dto/requests/query/find-subscriptions.creator.query';
import { SubscriptionStatisticCreatorResponse } from '../dto/responses/subscription-statistic.creator.response';
import { SubscriptionCreatorResponse } from '../dto/responses/subscription.creator.response';

@Injectable()
export class SubscriptionsCreatorService {
  constructor(private readonly prisma: PrismaService) {}

  public async findSubscriptions(
    creatorId: string,
    query: FindSubscriptionsCreatorQuery,
  ): Promise<PaginatedResponseShape<SubscriptionCreatorResponse>> {
    const search: Prisma.SubscriptionWhereInput[] = [
      {
        subscriber: {
          OR: [
            { username: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } },
            { settings: { siteTitle: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } } },
          ],
        },
      },
    ];

    const where: Prisma.SubscriptionFindManyArgs['where'] = {
      subscribedToId: creatorId,
      OR: query.search ? search : Prisma.skip,
      referrals: query.casinos ? { some: { providerId: { in: query.casinos } } } : Prisma.skip,
      subscriber: { oauthTokens: query.providers ? { some: { provider: { in: query.providers } } } : Prisma.skip },
    };

    const order: Record<FindSubscriptionsCreatorQuerySort, Prisma.SubscriptionOrderByWithRelationInput> = {
      [FindSubscriptionsCreatorQuerySort.ID]: { id: query.sortOrder },
      [FindSubscriptionsCreatorQuerySort.USERNAME]: { subscriber: { username: query.sortOrder } },
      [FindSubscriptionsCreatorQuerySort.CREATED_AT]: { createdAt: query.sortOrder },
      [FindSubscriptionsCreatorQuerySort.UPDATED_AT]: { updatedAt: query.sortOrder },
      [FindSubscriptionsCreatorQuerySort.TOTAL_EARNED]: { statistic: { earnsMonthlyTotal: query.sortOrder } },
      [FindSubscriptionsCreatorQuerySort.TOTAL_WAGERED]: { statistic: { wagersMonthlyTotal: query.sortOrder } },
    };

    return this.prisma.$.subscription.findManyWithCount(
      { skip: query.skip, take: query.take },
      { select: SubscriptionCreatorResponse.prismaSelect(), orderBy: order[query.sort], where: where },
    );
  }

  public async findSubscription(creatorId: string, subscriptionId: string): Promise<SubscriptionCreatorResponse> {
    const subscription = await this.prisma.$.subscription.findUnique({
      select: SubscriptionCreatorResponse.prismaSelect(),
      where: { id: subscriptionId, subscribedToId: creatorId },
    });

    if (!subscription) {
      throw new BadRequestException({ code: 'SUBSCRIPTION_NOT_FOUND' });
    }

    return subscription;
  }

  public async findSubscriptionStatistics(
    creatorId: string,
    subscriptionId: string,
  ): Promise<SubscriptionStatisticCreatorResponse> {
    const statistic = await this.prisma.$.subscriptionStatistic.findFirst({
      select: SubscriptionStatisticCreatorResponse.prismaSelect(),
      where: { subscription: { id: subscriptionId, subscribedToId: creatorId } },
    });

    if (!statistic) {
      throw new BadRequestException({ code: 'SUBSCRIPTION_NOT_FOUND' });
    }

    return statistic;
  }
}
