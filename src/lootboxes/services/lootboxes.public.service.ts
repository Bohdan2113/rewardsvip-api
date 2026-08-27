import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../../../libs/common/src';
import { Prisma, ProductStatus, StoreStatus, UserRole } from '../../../libs/common/src/prisma/.generated/client';
import { PaginatedResponseShape } from '../../../libs/common/src/shared/dto/response/paginated.response';
import {
  FindLootboxesOpenHistoryUserQuery,
  FindLootboxesOpenHistoryUserQuerySort,
} from '../dto/requests/query/find-lootboxes-open-history.public.query';
import { FindLootboxesTopHistoryUserQuery } from '../dto/requests/query/find-lootboxes-top-history.public.query';
import {
  FindLootboxesPublicQuery,
  FindLootboxesPublicQuerySort,
} from '../dto/requests/query/find-lootboxes.public.query';
import { LootboxIdentityPublicResponse } from '../dto/responses/lootbox-identity.public.response';
import { LootboxOpenHistoryUserResponse } from '../dto/responses/lootbox-open-history.user.response';

@Injectable()
export class LootboxesPublicService {
  constructor(private readonly prisma: PrismaService) {}

  public async findAllLootboxes(
    query: FindLootboxesPublicQuery,
  ): Promise<PaginatedResponseShape<LootboxIdentityPublicResponse>> {
    const search: Prisma.LootboxIdentityWhereInput[] = [
      { lootbox: { name: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } } },
    ];

    const where: Prisma.LootboxIdentityFindManyArgs['where'] = {
      OR: query.search ? search : Prisma.skip,
      isLastVersion: true,
      lootboxPrice: {
        lte: query.priceLte ?? Prisma.skip,
        gte: query.priceGte ?? Prisma.skip,
      },
      lootbox: {
        isDeleted: false,
        mark: { in: query.marks ?? Prisma.skip },
        userId: { in: query.creatorIds ?? Prisma.skip },
        id: { in: query.lootboxesIds ?? Prisma.skip },
        slug: { in: query.lootboxesSlugs ?? Prisma.skip },
        user: {
          roles: { has: UserRole.CREATOR },
          isApproved: true,
          isDeleted: false,
          settings: { maintanceMode: false },
        },
      },
    };

    const order: Record<FindLootboxesPublicQuerySort, Prisma.LootboxIdentityOrderByWithRelationInput> = {
      [FindLootboxesPublicQuerySort.CREATED_AT]: { createdAt: query.sortOrder },
      [FindLootboxesPublicQuerySort.UPDATED_AT]: { updatedAt: query.sortOrder },
      [FindLootboxesPublicQuerySort.VERSION]: { lootboxVersion: query.sortOrder },
      [FindLootboxesPublicQuerySort.PRICE]: { lootboxPrice: query.sortOrder },
      [FindLootboxesPublicQuerySort.TOP_UNBOXING]: { openHistories: { _count: query.sortOrder } },
    };

    return await this.prisma.$.lootboxIdentity.findManyWithCount(
      { skip: query.skip, take: query.take },
      {
        where,
        orderBy: order[query.sort],
        select: LootboxIdentityPublicResponse.prismaSelect(crypto.randomUUID()),
      },
    );
  }

  public async findOneLootboxById(lootboxId: string): Promise<LootboxIdentityPublicResponse> {
    const lootbox = await this.prisma.$.lootboxIdentity.findFirst({
      where: {
        isLastVersion: true,
        lootboxId,
        lootbox: {
          isDeleted: false,
          user: {
            roles: { has: UserRole.CREATOR },
            isApproved: true,
            isDeleted: false,
            settings: { maintanceMode: false },
          },
        },
      },
      select: LootboxIdentityPublicResponse.prismaSelect(crypto.randomUUID()),
    });

    if (!lootbox) {
      throw new BadRequestException({ code: 'LOOTBOX_NOT_FOUND' });
    }

    return lootbox;
  }

  public async findOneLootboxBySlug(lootboxSlug: string): Promise<LootboxIdentityPublicResponse> {
    const lootbox = await this.prisma.$.lootboxIdentity.findFirst({
      where: {
        isLastVersion: true,
        lootbox: {
          slug: lootboxSlug,
          isDeleted: false,
          user: {
            roles: { has: UserRole.CREATOR },
            isApproved: true,
            isDeleted: false,
            settings: { maintanceMode: false },
          },
        },
      },
      select: LootboxIdentityPublicResponse.prismaSelect(crypto.randomUUID()),
    });

    if (!lootbox) {
      throw new BadRequestException({ code: 'LOOTBOX_NOT_FOUND' });
    }

    return lootbox;
  }

  public async findAllLootboxesHistory(
    query: FindLootboxesOpenHistoryUserQuery,
  ): Promise<PaginatedResponseShape<LootboxOpenHistoryUserResponse>> {
    const where: Prisma.LootboxOpenHistoryFindManyArgs['where'] = {
      userId: { in: query.userIds ?? Prisma.skip },
      lootboxIdentity: {
        lootboxId: { in: query.lootboxIds ?? Prisma.skip },
        lootbox: {
          isDeleted: false,
          userId: { in: query.creatorIds ?? Prisma.skip },
          user: {
            roles: { has: UserRole.CREATOR },
            isApproved: true,
            isDeleted: false,
            settings: { maintanceMode: false },
          },
        },
      },
      storeProduct: {
        isDeleted: false,
        status: ProductStatus.ACTIVE,
        store: { status: StoreStatus.ACTIVE },
      },
    };

    const order: Record<FindLootboxesOpenHistoryUserQuerySort, Prisma.LootboxOpenHistoryOrderByWithRelationInput> = {
      [FindLootboxesOpenHistoryUserQuerySort.ODDS]: { lootboxItem: { odds: query.sortOrder } },
      [FindLootboxesOpenHistoryUserQuerySort.CREATED_AT]: { createdAt: query.sortOrder },
      [FindLootboxesOpenHistoryUserQuerySort.LOOTBOX_ID]: { updatedAt: query.sortOrder },
      [FindLootboxesOpenHistoryUserQuerySort.PRODUCT_ID]: { storeProduct: { id: query.sortOrder } },
      [FindLootboxesOpenHistoryUserQuerySort.PRODUCT_PRICE]: { productPrice: query.sortOrder },
    };

    return await this.prisma.$.lootboxOpenHistory.findManyWithCount(
      { skip: query.skip, take: query.take },
      { where, orderBy: order[query.sort], select: LootboxOpenHistoryUserResponse.prismaSelect(crypto.randomUUID()) },
    );
  }

  public async findTopLootboxesHistory(
    query: FindLootboxesTopHistoryUserQuery,
  ): Promise<PaginatedResponseShape<LootboxOpenHistoryUserResponse>> {
    const where: Prisma.LootboxOpenHistoryFindManyArgs['where'] = {
      userId: { in: query.userIds ?? Prisma.skip },
      lootboxIdentity: {
        lootboxId: { in: query.lootboxIds ?? Prisma.skip },
        lootbox: {
          isDeleted: false,
          userId: { in: query.creatorIds ?? Prisma.skip },
          user: {
            roles: { has: UserRole.CREATOR },
            isApproved: true,
            isDeleted: false,
            settings: { maintanceMode: false },
          },
        },
      },
      storeProduct: {
        isDeleted: false,
        status: ProductStatus.ACTIVE,
        store: { status: StoreStatus.ACTIVE },
      },
    };

    const [total, data] = await Promise.all([
      this.prisma.$.storeProduct.count({
        where: { lootboxOpenHistories: { some: where } },
      }),
      this.prisma.$.lootboxOpenHistory.findMany({
        where,
        skip: query.skip,
        take: query.take,
        distinct: ['storeProductId'],
        orderBy: [{ lootboxItem: { odds: Prisma.SortOrder.asc } }, { createdAt: Prisma.SortOrder.desc }],
        select: LootboxOpenHistoryUserResponse.prismaSelect(crypto.randomUUID()),
      }),
    ]);

    return { data, total };
  }

  public async findOneLootboxHistory(historyId: string): Promise<LootboxOpenHistoryUserResponse> {
    const lootbox = await this.prisma.$.lootboxOpenHistory.findFirst({
      where: {
        id: historyId,
        lootboxIdentity: {
          lootbox: {
            isDeleted: false,
            user: {
              roles: { has: UserRole.CREATOR },
              isApproved: true,
              isDeleted: false,
              settings: { maintanceMode: false },
            },
          },
        },
        storeProduct: {
          isDeleted: false,
          status: ProductStatus.ACTIVE,
          store: { status: StoreStatus.ACTIVE },
        },
      },
      select: LootboxOpenHistoryUserResponse.prismaSelect(crypto.randomUUID()),
    });

    if (!lootbox) {
      throw new BadRequestException({ code: 'LOOTBOX_HISTORY_NOT_FOUND' });
    }

    return lootbox;
  }
}
