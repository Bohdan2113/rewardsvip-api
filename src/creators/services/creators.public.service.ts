import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../../../libs/common/src';
import {
  ChallengeType,
  LeaderboardStatus,
  OfferStatus,
  Prisma,
  ProductStatus,
  RaffleStatus,
  StoreChallengeStatus,
  StoreStatus,
  UserRole,
} from '../../../libs/common/src/prisma/.generated/client';
import { PaginatedResponseShape } from '../../../libs/common/src/shared/dto/response/paginated.response';
import { FindCreatorsPublicQuerySort } from '../dto/requests/query/find-creators.public.query';
import { FindCreatorsUserQuery } from '../dto/requests/query/find-creators.user.query';
import { CreatorMetadataPublicResponse } from '../dto/responses/creator-metadata.public.response';
import { CreatorPublicResponse } from '../dto/responses/creator.public.response';

@Injectable()
export class CreatorsPublicService {
  constructor(private readonly prisma: PrismaService) {}

  public async findAllCreators(query: FindCreatorsUserQuery): Promise<PaginatedResponseShape<CreatorPublicResponse>> {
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
        select: CreatorPublicResponse.prismaSelect(),
        orderBy: order[query.sort],
        where,
      },
    );
  }

  public async findOneCreatorById(creatorId: string): Promise<CreatorPublicResponse> {
    const creator = await this.prisma.$.user.findFirst({
      where: {
        id: creatorId,
        roles: { has: UserRole.CREATOR },
        isDeleted: false,
      },
      select: CreatorPublicResponse.prismaSelect(),
    });

    if (!creator) {
      throw new BadRequestException({ code: 'CREATOR_NOT_FOUND' });
    }

    return creator;
  }

  public async findOneCreatorBySlug(slug: string): Promise<CreatorPublicResponse> {
    const creator = await this.prisma.$.user.findFirst({
      where: {
        settings: { siteSlug: slug },
        roles: { has: UserRole.CREATOR },
        isDeleted: false,
      },
      select: CreatorPublicResponse.prismaSelect(),
    });

    if (!creator) {
      throw new BadRequestException({ code: 'CREATOR_NOT_FOUND' });
    }

    return creator;
  }

  public async findCreatorMetadataBySlug(slug: string): Promise<CreatorMetadataPublicResponse> {
    const creator = await this.prisma.$.user.findFirst({
      where: {
        settings: { siteSlug: slug },
        roles: { has: UserRole.CREATOR },
        isDeleted: false,
      },
      select: { id: true },
    });

    if (!creator) {
      throw new BadRequestException({ code: 'CREATOR_NOT_FOUND' });
    }

    const [leaderboards, challenges, raffles, events, lootboxes, wagers, products, offers] = await Promise.all([
      this.prisma.$.leaderboard.findFirst({
        select: { id: true },
        where: { creatorId: creator.id, status: { in: [LeaderboardStatus.ACTIVE, LeaderboardStatus.FINISHED] } },
      }),
      this.prisma.$.storeChallenge.findFirst({
        select: { id: true },
        where: {
          challengeTemplate: { NOT: { type: ChallengeType.WAGER }, isDisabled: false },
          status: StoreChallengeStatus.ACTIVE,
          isDeleted: false,
          store: { ownerId: creator.id, status: StoreStatus.ACTIVE },
        },
      }),
      this.prisma.$.storeRaffle.findFirst({
        select: { id: true },
        where: { status: RaffleStatus.ACTIVE, store: { ownerId: creator.id, status: StoreStatus.ACTIVE } },
      }),
      this.prisma.$.event.findFirst({
        select: { id: true },
        where: { userId: creator.id, isDeleted: false },
      }),
      this.prisma.$.lootbox.findFirst({
        select: { id: true },
        where: { userId: creator.id, isDeleted: false },
      }),
      this.prisma.$.storeChallenge.findFirst({
        select: { id: true },
        where: {
          challengeTemplate: { type: ChallengeType.WAGER, isDisabled: false },
          status: StoreChallengeStatus.ACTIVE,
          isDeleted: false,
          store: { ownerId: creator.id, status: StoreStatus.ACTIVE },
        },
      }),
      this.prisma.$.storeProduct.findFirst({
        select: { id: true },
        where: {
          isDeleted: false,
          status: ProductStatus.ACTIVE,
          store: { ownerId: creator.id, status: StoreStatus.ACTIVE },
        },
      }),
      this.prisma.$.offerExclusive.findFirst({
        select: { id: true },
        where: { creatorId: creator.id, status: OfferStatus.ACTIVE },
      }),
    ]);

    return {
      leaderboards: Boolean(leaderboards),
      challenges: Boolean(challenges),
      raffles: Boolean(raffles),
      events: Boolean(events),
      lootboxes: Boolean(lootboxes),
      wagers: Boolean(wagers),
      products: Boolean(products),
      offers: Boolean(offers),
    };
  }
}
