import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../../../libs/common/src';
import { Prisma } from '../../../libs/common/src/prisma/.generated/client';
import { PaginatedResponseShape } from '../../../libs/common/src/shared/dto/response/paginated.response';
import { FindSubscriptionsAdminQuery } from '../dto/requests/query/find-subscriptions.admin.query';
import { FindSubscriptionsCreatorQuerySort } from '../dto/requests/query/find-subscriptions.creator.query';
import { SubscriptionStatisticCreatorResponse } from '../dto/responses/subscription-statistic.creator.response';
import { SubscriptionAdminResponse } from '../dto/responses/subscription.admin.response';

@Injectable()
export class SubscriptionsAdminService {
  constructor(private readonly prisma: PrismaService) {}

  public async findSubscriptions(
    query: FindSubscriptionsAdminQuery,
  ): Promise<PaginatedResponseShape<SubscriptionAdminResponse>> {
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
      OR: query.search ? search : Prisma.skip,
      subscriberId: { in: query.userIds ?? Prisma.skip },
      subscribedToId: { in: query.creatorIds ?? Prisma.skip },
      referrals: query.casinos ? { some: { providerId: { in: query.casinos } } } : Prisma.skip,
      subscriber: query.providers ? { oauthTokens: { some: { provider: { in: query.providers } } } } : Prisma.skip,
    };

    const order: Record<FindSubscriptionsCreatorQuerySort, Prisma.SubscriptionOrderByWithRelationInput> = {
      [FindSubscriptionsCreatorQuerySort.ID]: { id: query.sortOrder },
      [FindSubscriptionsCreatorQuerySort.USERNAME]: { subscriber: { username: query.sortOrder } },
      [FindSubscriptionsCreatorQuerySort.CREATED_AT]: { createdAt: query.sortOrder },
      [FindSubscriptionsCreatorQuerySort.UPDATED_AT]: { updatedAt: query.sortOrder },
      [FindSubscriptionsCreatorQuerySort.TOTAL_EARNED]: { statistic: { earnsMonthlyTotal: query.sortOrder } },
      [FindSubscriptionsCreatorQuerySort.TOTAL_WAGERED]: { statistic: { earnsMonthlyTotal: query.sortOrder } },
    };

    return this.prisma.$.subscription.findManyWithCount(
      { skip: query.skip, take: query.take },
      { select: SubscriptionAdminResponse.prismaSelect(), orderBy: order[query.sort], where: where },
    );
  }

  public async findSubscription(subscriptionId: string): Promise<SubscriptionAdminResponse> {
    const subscription = await this.prisma.$.subscription.findUnique({
      select: SubscriptionAdminResponse.prismaSelect(),
      where: { id: subscriptionId },
    });

    if (!subscription) {
      throw new BadRequestException({ code: 'SUBSCRIPTION_NOT_FOUND' });
    }

    return subscription;
  }

  public async findSubscriptionStatistics(subscriptionId: string): Promise<SubscriptionStatisticCreatorResponse> {
    const statistic = await this.prisma.$.subscriptionStatistic.findFirst({
      select: SubscriptionStatisticCreatorResponse.prismaSelect(),
      where: { subscriptionId },
    });

    if (!statistic) {
      throw new BadRequestException({ code: 'SUBSCRIPTION_NOT_FOUND' });
    }

    return statistic;
  }
}
