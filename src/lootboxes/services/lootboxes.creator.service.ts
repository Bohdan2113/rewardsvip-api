import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../../../libs/common/src';
import { Prisma, ProductStatus } from '../../../libs/common/src/prisma/.generated/client';
import { PaginatedResponseShape } from '../../../libs/common/src/shared/dto/response/paginated.response';
import { FileType } from '../../files/files.enum';
import { FilesService } from '../../files/files.service';
import { CreateLootboxCreatorBody } from '../dto/requests/body/create-lootbox.creator.body';
import { UpdateLootboxCreatorBody } from '../dto/requests/body/update-lootbox.creator.body';
import {
  FindLootboxesOpenHistoryUserQuery,
  FindLootboxesOpenHistoryUserQuerySort,
} from '../dto/requests/query/find-lootboxes-open-history.public.query';
import { FindLootboxesTopHistoryUserQuery } from '../dto/requests/query/find-lootboxes-top-history.public.query';
import { FindLootboxesCreatorQuery } from '../dto/requests/query/find-lootboxes.creator.query';
import { FindLootboxesPublicQuerySort } from '../dto/requests/query/find-lootboxes.public.query';
import { LootboxIdentityPublicResponse } from '../dto/responses/lootbox-identity.public.response';
import { LootboxOpenHistoryUserResponse } from '../dto/responses/lootbox-open-history.user.response';
import { LootboxesCommonService } from './lootboxes.common.service';
import { LootboxesNotificationsService } from './lootboxes.notifications.service';

@Injectable()
export class LootboxesCreatorService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly filesService: FilesService,
    private readonly lootboxesCommonService: LootboxesCommonService,
    private readonly lootboxesNotificationsService: LootboxesNotificationsService,
  ) {}

  public async findAllLootboxes(
    userId: string,
    query: FindLootboxesCreatorQuery,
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
        mark: { in: query.marks ?? Prisma.skip },
        isDeleted: query.isDeleted ?? Prisma.skip,
        id: { in: query.lootboxesIds ?? Prisma.skip },
        slug: { in: query.lootboxesSlugs ?? Prisma.skip },
        userId: { equals: userId, in: query.creatorIds ?? Prisma.skip },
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
        select: LootboxIdentityPublicResponse.prismaSelect(userId),
      },
    );
  }

  public async findOneLootboxById(userId: string, lootboxId: string): Promise<LootboxIdentityPublicResponse> {
    const lootbox = await this.prisma.$.lootboxIdentity.findFirst({
      where: { isLastVersion: true, lootboxId },
      select: LootboxIdentityPublicResponse.prismaSelect(userId),
    });

    if (!lootbox) {
      throw new BadRequestException({ code: 'LOOTBOX_NOT_FOUND' });
    }

    return lootbox;
  }

  public async findOneLootboxBySlug(userId: string, lootboxSlug: string): Promise<LootboxIdentityPublicResponse> {
    const lootbox = await this.prisma.$.lootboxIdentity.findFirst({
      where: { isLastVersion: true, lootbox: { slug: lootboxSlug } },
      select: LootboxIdentityPublicResponse.prismaSelect(userId),
    });

    if (!lootbox) {
      throw new BadRequestException({ code: 'LOOTBOX_NOT_FOUND' });
    }

    return lootbox;
  }

  public async findAllLootboxesHistory(
    userId: string,
    query: FindLootboxesOpenHistoryUserQuery,
  ): Promise<PaginatedResponseShape<LootboxOpenHistoryUserResponse>> {
    const where: Prisma.LootboxOpenHistoryFindManyArgs['where'] = {
      userId: { in: query.userIds ?? Prisma.skip },
      lootboxIdentity: {
        lootboxId: { in: query.lootboxIds ?? Prisma.skip },
        lootbox: { userId: { in: query.creatorIds ?? Prisma.skip } },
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
    userId: string,
    query: FindLootboxesTopHistoryUserQuery,
  ): Promise<PaginatedResponseShape<LootboxOpenHistoryUserResponse>> {
    const where: Prisma.LootboxOpenHistoryFindManyArgs['where'] = {
      userId: { in: query.userIds ?? Prisma.skip },
      lootboxIdentity: {
        lootboxId: { in: query.lootboxIds ?? Prisma.skip },
        lootbox: { userId: { in: query.creatorIds ?? Prisma.skip } },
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

  public async findOneLootboxHistory(userId: string, historyId: string): Promise<LootboxOpenHistoryUserResponse> {
    const lootbox = await this.prisma.$.lootboxOpenHistory.findFirst({
      where: { id: historyId, userId },
      select: LootboxOpenHistoryUserResponse.prismaSelect(crypto.randomUUID()),
    });

    if (!lootbox) {
      throw new BadRequestException({ code: 'LOOTBOX_HISTORY_NOT_FOUND' });
    }

    return lootbox;
  }

  public async createLootbox(userId: string, body: CreateLootboxCreatorBody): Promise<LootboxIdentityPublicResponse> {
    // load related data
    const productIds = body.items.map((item) => item.storeProductId);

    const [existsSlug, storeProducts] = await Promise.all([
      this.prisma.$.lootboxIdentity.findFirst({
        select: { lootboxId: true },
        where: { lootbox: { userId, slug: { equals: body.slug, mode: 'insensitive' } } },
      }),
      this.prisma.$.storeProduct.findMany({
        select: { id: true },
        where: {
          id: { in: productIds },
          store: { ownerId: userId },
          status: ProductStatus.ACTIVE,
          isDeleted: false,
        },
      }),
    ]);

    // check slug and product constraints
    if (existsSlug) {
      throw new BadRequestException({ code: 'LOOTBOX_SLUG_ALREADY_EXISTS' });
    }
    if (!Prisma.Decimal.sum(...body.items.map((item) => item.odds), 0).equals(1)) {
      throw new BadRequestException({ code: 'LOOTBOX_TOTAL_ODDS_SHOULD_BE_100' });
    }
    if (new Set(productIds).size !== new Set(storeProducts.map((product) => product.id)).size) {
      throw new BadRequestException({ code: 'STORE_PRODUCT_NOT_FOUND' });
    }

    // calculate tickets distribution
    const tickets = this.lootboxesCommonService.calculateTicketsDistribution(body.items);

    // upload image
    const imageUrl = body.image ? await this.filesService.uploadFile(FileType.LOOTBOX, body.image) : Prisma.skip;

    // create lootbox in transaction
    return await this.prisma.$.$transaction(async (tx) => {
      const lootbox = await tx.lootboxIdentity.create({
        select: LootboxIdentityPublicResponse.prismaSelect(crypto.randomUUID()),
        data: {
          lootboxPrice: body.lootboxPrice,
          items: { createMany: { data: tickets } },
          lootbox: {
            create: {
              userId,
              name: body.name,
              slug: body.slug,
              mark: body.mark,
              imageUrl: body.image === null ? null : imageUrl,
            },
          },
        },
      });

      await this.lootboxesNotificationsService.sendCaseNewNotification(lootbox.lootbox, tx);

      return lootbox;
    });
  }

  public async updateLootbox(
    userId: string,
    lootboxId: string,
    body: UpdateLootboxCreatorBody,
  ): Promise<LootboxIdentityPublicResponse> {
    // check record existing
    const lootbox = await this.prisma.$.lootboxIdentity.findFirstOrThrow({
      where: { lootbox: { id: lootboxId, userId }, isLastVersion: true },
      orderBy: { lootboxVersion: Prisma.SortOrder.desc },
      select: { lootboxId: true, lootboxVersion: true, lootboxPrice: true, items: true },
    });

    if (!lootbox) {
      throw new BadRequestException({ code: 'LOOTBOX_NOT_FOUND' });
    }

    // check slug constraints
    if (typeof body.slug === 'string') {
      const existsSlug = await this.prisma.$.lootboxIdentity.findFirst({
        where: { lootbox: { id: { not: lootbox.lootboxId }, slug: { equals: body.slug, mode: 'insensitive' } } },
        select: { lootboxId: true },
      });

      if (existsSlug) {
        throw new BadRequestException({ code: 'LOOTBOX_SLUG_ALREADY_EXISTS' });
      }
    }

    // check products constraints
    if (typeof body.items === 'object') {
      const productIds = body.items.map((item) => item.storeProductId);

      const storeProducts = await this.prisma.$.storeProduct.findMany({
        select: { id: true, price: true },
        where: {
          id: { in: productIds },
          store: { ownerId: userId },
          status: ProductStatus.ACTIVE,
          isDeleted: false,
        },
      });

      if (!Prisma.Decimal.sum(...body.items.map((item) => item.odds), 0).equals(1)) {
        throw new BadRequestException({ code: 'LOOTBOX_TOTAL_ODDS_SHOULD_BE_100' });
      }
      if (new Set(productIds).size !== new Set(storeProducts.map((product) => product.id)).size) {
        throw new BadRequestException({ code: 'STORE_PRODUCT_NOT_FOUND' });
      }
    }

    // calculate tickets distribution
    const tickets = body.items && this.lootboxesCommonService.calculateTicketsDistribution(body.items);

    // upload image
    const imageUrl = body.image ? await this.filesService.uploadFile(FileType.LOOTBOX, body.image) : Prisma.skip;

    // create incremented identity of existing lootbox
    if (typeof body.lootboxPrice !== 'undefined' || body.items) {
      const items = await this.prisma.$.lootboxItem.findMany({
        select: { storeProductId: true, odds: true, ticketsStart: true, ticketsEnd: true },
        where: { lootboxId: lootbox.lootboxId, lootboxVersion: lootbox.lootboxVersion },
      });

      return await this.prisma.$.$transaction(async (tx) => {
        const increasedIdentity = await tx.lootboxIdentity.create({
          select: { lootboxId: true, lootboxVersion: true },
          data: {
            isLastVersion: true,
            lootboxId: lootbox.lootboxId,
            lootboxVersion: lootbox.lootboxVersion + 1,
            lootboxPrice: body.lootboxPrice ?? lootbox.lootboxPrice,
          },
        });

        await tx.lootboxIdentity.updateMany({
          where: { lootboxId: lootbox.lootboxId, lootboxVersion: lootbox.lootboxVersion },
          data: { isLastVersion: false },
        });

        return await tx.lootboxIdentity.update({
          select: LootboxIdentityPublicResponse.prismaSelect(crypto.randomUUID()),
          data: {
            isLastVersion: true,
            items: !body.items ? { createMany: { data: items } } : { createMany: { data: tickets } },
            lootbox: {
              update: {
                name: body.name ?? Prisma.skip,
                slug: body.slug ?? Prisma.skip,
                mark: body.mark ?? Prisma.skip,
                isDeleted: body.isDeleted ?? Prisma.skip,
                imageUrl: body.image === null ? null : imageUrl,
              },
            },
          },
          where: {
            lootboxId_lootboxVersion: {
              lootboxId: increasedIdentity.lootboxId,
              lootboxVersion: increasedIdentity.lootboxVersion,
            },
          },
        });
      });
    }

    // updated current identity without incrementing
    return await this.prisma.$.lootboxIdentity.update({
      select: LootboxIdentityPublicResponse.prismaSelect(crypto.randomUUID()),
      data: {
        lootbox: {
          update: {
            name: body.name ?? Prisma.skip,
            slug: body.slug ?? Prisma.skip,
            mark: body.mark ?? Prisma.skip,
            imageUrl: body.image === null ? null : imageUrl,
            isDeleted: body.isDeleted ?? Prisma.skip,
          },
        },
      },
      where: {
        lootboxId_lootboxVersion: {
          lootboxId: lootbox.lootboxId,
          lootboxVersion: lootbox.lootboxVersion,
        },
      },
    });
  }
}
