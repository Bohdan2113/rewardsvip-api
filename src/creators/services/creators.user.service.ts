import { BadRequestException, Injectable } from '@nestjs/common';
import { MurLock } from 'murlock';
import { ChallengesSubscriptionService } from 'src/challenges/services/challenges.subscription.service';
import { PrismaService } from '../../../libs/common/src';
import { Prisma, UserRole } from '../../../libs/common/src/prisma/.generated/client';
import { PaginatedResponseShape } from '../../../libs/common/src/shared/dto/response/paginated.response';

import { StreamSubscriptionService } from 'src/streams/services/stream.subscription.service';
import { WalletsUserService } from 'src/wallets/services/wallets.user.service';
import { FindCreatorsPublicQuerySort } from '../dto/requests/query/find-creators.public.query';
import { FindCreatorsUserQuery } from '../dto/requests/query/find-creators.user.query';
import { CreatorUserResponse } from '../dto/responses/creator.user.response';

@Injectable()
export class CreatorsUserService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly challengesSubscriptionService: ChallengesSubscriptionService,
    private readonly walletsUserService: WalletsUserService,
    private readonly streamSubscriptionService: StreamSubscriptionService,
  ) {}

  public async findAllCreators(
    userId: string,
    query: FindCreatorsUserQuery,
  ): Promise<PaginatedResponseShape<CreatorUserResponse>> {
    const search: Prisma.UserWhereInput[] = [
      { email: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } },
      { username: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } },
      { settings: { siteTitle: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } } },
    ];

    const where: Prisma.UserFindManyArgs['where'] = {
      OR: query.search ? search : Prisma.skip,
      username: { not: 'System' },
      id: { in: query.creatorIds ?? Prisma.skip },
      roles: { has: UserRole.CREATOR },
      settings: { maintanceMode: false },
      liveStreamSettings: { categories: query.categories ? { hasSome: query.categories } : Prisma.skip },
      isDeleted: false,
      isApproved: true,
      isFaux: query.isFaux ?? Prisma.skip,
      createdAt: { gte: query.fromDate ?? Prisma.skip, lte: query.toDate ?? Prisma.skip },
      oauthTokens: query.providers ? { some: { provider: { in: query.providers } } } : Prisma.skip,
      subscribers:
        typeof query.imSubscribed === 'boolean'
          ? {
              some: query.imSubscribed ? { subscriberId: userId } : Prisma.skip,
              none: !query.imSubscribed ? { subscriberId: userId } : Prisma.skip,
            }
          : Prisma.skip,

      AND: [
        {
          casinoConnections:
            query.casinos || query.casinosIds
              ? {
                  some: {
                    provider: {
                      id: { in: query.casinosIds ?? Prisma.skip },
                      default: { in: query.casinos ?? Prisma.skip },
                    },
                  },
                }
              : Prisma.skip,
        },
        {
          casinoConnections:
            typeof query.hasCasinoConnections === 'boolean'
              ? {
                  some: query.hasCasinoConnections ? {} : Prisma.skip,
                  none: !query.hasCasinoConnections ? {} : Prisma.skip,
                }
              : Prisma.skip,
        },
      ],
    };

    const order: Record<FindCreatorsPublicQuerySort, Prisma.UserOrderByWithRelationInput[]> = {
      [FindCreatorsPublicQuerySort.ID]: [{ isFaux: 'asc' }, { id: query.sortOrder }],
      [FindCreatorsPublicQuerySort.EMAIL]: [{ isFaux: 'asc' }, { email: query.sortOrder }],
      [FindCreatorsPublicQuerySort.IS_LIVE]: [{ isFaux: 'asc' }, { isLive: query.sortOrder }],
      [FindCreatorsPublicQuerySort.USERNAME]: [{ isFaux: 'asc' }, { username: query.sortOrder }],
      [FindCreatorsPublicQuerySort.CREATED_AT]: [{ isFaux: 'asc' }, { createdAt: query.sortOrder }],
      [FindCreatorsPublicQuerySort.SUBSCRIPTIONS]: [{ isFaux: 'asc' }, { subscribersExternalCount: query.sortOrder }],
    };

    return await this.prisma.$.user.findManyWithCount(
      { skip: query.skip, take: query.take },
      {
        select: CreatorUserResponse.prismaSelect(userId),
        orderBy: order[query.sort],
        where,
      },
    );
  }

  public async findOneCreatorById(userId: string, creatorId: string): Promise<CreatorUserResponse> {
    const creator = await this.prisma.$.user.findFirst({
      where: {
        id: creatorId,
        roles: { has: UserRole.CREATOR },
        isDeleted: false,
      },
      select: CreatorUserResponse.prismaSelect(userId),
    });

    if (!creator) {
      throw new BadRequestException({ code: 'CREATOR_NOT_FOUND' });
    }

    return creator;
  }

  public async findOneCreatorBySlug(userId: string, slug: string): Promise<CreatorUserResponse> {
    const creator = await this.prisma.$.user.findFirst({
      where: {
        settings: { siteSlug: slug },
        roles: { has: UserRole.CREATOR },
        isDeleted: false,
      },
      select: CreatorUserResponse.prismaSelect(userId),
    });

    if (!creator) {
      throw new BadRequestException({ code: 'CREATOR_NOT_FOUND' });
    }

    return creator;
  }

  @MurLock(5000, 'creator-subscribe', 'user.id', 'creatorId')
  public async subscribeCreator(user: Express.User, creatorId: string) {
    const [creator, subscription, subscriptionsCount] = await Promise.all([
      this.prisma.$.user.findFirst({
        select: { id: true, store: { select: { id: true, type: true } } },
        where: {
          id: creatorId,
          roles: { has: UserRole.CREATOR },
          isDeleted: false,
          isApproved: true,
          settings: { maintanceMode: false },
        },
      }),
      this.prisma.$.subscription.count({
        where: { subscriberId: user.id, subscribedToId: creatorId },
      }),
      this.prisma.$.subscription.count({
        where: { subscribedToId: creatorId },
      }),
    ]);

    if (!creator) {
      throw new BadRequestException({ code: 'CREATOR_NOT_FOUND' });
    }
    if (!creator.store) {
      throw new BadRequestException({ code: 'STORE_NOT_FOUND' });
    }
    if (subscription) {
      throw new BadRequestException({ code: 'ALREADY_SUBSCRIBED' });
    }
    if (user.id === creatorId) {
      throw new BadRequestException({ code: 'CANNOT_SUBSCRIBE_TO_YOURSELF' });
    }

    const creatorStoreId = creator.store.id;

    return await this.prisma.$.$transaction(async (tx) => {
      const wallet = await this.walletsUserService.createUserWallets(user.id, creatorStoreId, tx);

      await this.challengesSubscriptionService.setChallengesProgressAfterSubscribe(creatorId, user.id, wallet.id, tx);

      const subscription = await tx.subscription.upsert({
        where: { subscriberId_subscribedToId: { subscriberId: user.id, subscribedToId: creatorId } },
        select: { id: true, subscriberId: true, subscribedToId: true },
        create: { subscriberId: user.id, subscribedToId: creatorId, order: subscriptionsCount + 1 },
        update: {},
      });

      await this.streamSubscriptionService.subscribeUserToExistingStream(user, creator.id, tx);

      return subscription;
    });
  }

  @MurLock(5000, 'creator-unsubscribe', 'userId', 'creatorId')
  public async unsubscribeCreator(userId: string, creatorId: string) {
    const subscription = await this.prisma.$.subscription.findFirst({
      where: { subscriberId: userId, subscribedToId: creatorId },
      select: {
        id: true,
        order: true,
        subscriberId: true,
        subscribedToId: true,
        subscribedTo: { select: { oauthTokens: { select: { accountId: true, provider: true, streamOnline: true } } } },
        subscriber: { select: { oauthTokens: { select: { accountId: true, provider: true, streamOnline: true } } } },
      },
    });

    if (!subscription) {
      throw new BadRequestException({ code: 'SUBSCRIPTION_NOT_FOUND' });
    }

    return await this.prisma.$.$transaction(async (tx) => {
      await tx.lootboxOpenHistory.deleteMany({
        where: {
          userId: subscription.subscriberId,
          lootboxIdentity: { lootbox: { userId: subscription.subscribedToId } },
        },
      });

      await tx.notification.deleteMany({
        where: {
          userId: subscription.subscriberId,
          creatorId: subscription.subscribedToId,
        },
      });

      await tx.productOrder.deleteMany({
        where: {
          userId: subscription.subscriberId,
          product: { store: { ownerId: subscription.subscribedToId } },
        },
      });

      await tx.raffleTicket.deleteMany({
        where: {
          userId: subscription.subscriberId,
          raffle: { store: { ownerId: subscription.subscribedToId } },
        },
      });

      await tx.staff.deleteMany({
        where: {
          memberId: subscription.subscriberId,
          creatorId: subscription.subscribedToId,
        },
      });

      await tx.subscriptionReferral.deleteMany({
        where: {
          subscription: {
            subscriberId: subscription.subscriberId,
            subscribedToId: subscription.subscribedToId,
          },
        },
      });

      await tx.supportTicketMessage.deleteMany({
        where: {
          senderId: subscription.subscriberId,
          ticket: { creatorId: subscription.subscribedToId },
        },
      });

      await tx.supportTicket.deleteMany({
        where: {
          userId: subscription.subscriberId,
          creatorId: subscription.subscribedToId,
        },
      });

      await this.challengesSubscriptionService.deleteChallengesProgressAfterUnsubscribe(
        subscription.subscribedToId,
        subscription.subscriberId,
        tx,
      );

      await this.streamSubscriptionService.unsubscribeUserFromExistingStream(
        subscription.subscriber.oauthTokens,
        subscription.subscribedTo.oauthTokens,
      );

      await tx.transaction.deleteMany({
        where: {
          wallet: {
            userId: subscription.subscriberId,
            store: { ownerId: subscription.subscribedToId },
          },
        },
      });

      await tx.wallet.deleteMany({
        where: {
          userId: subscription.subscriberId,
          store: { ownerId: subscription.subscribedToId },
        },
      });

      await tx.subscription.updateMany({
        where: { subscriberId: subscription.subscriberId, order: { gt: subscription.order } },
        data: { order: { decrement: 1 } },
      });

      return await tx.subscription.delete({
        select: { id: true },
        where: { id: subscription.id },
      });
    });
  }
}
