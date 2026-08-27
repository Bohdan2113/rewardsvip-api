import { BadRequestException, Injectable } from '@nestjs/common';
import crypto from 'crypto';
import { MurLock } from 'murlock';
import { PrismaService } from '../../../libs/common/src';
import { Prisma, TransactionTag } from '../../../libs/common/src/prisma/.generated/client';
import {
  InventoryItemSource,
  ProductStatus,
  StoreStatus,
  TransactionType,
  UserRole,
  WalletType,
} from '../../../libs/common/src/prisma/.generated/enums';
import { TICKETS_TOTAL_COUNT } from '../../../libs/common/src/shared/consts/tickets.consts';
import { PaginatedResponseShape } from '../../../libs/common/src/shared/dto/response/paginated.response';
import { TransactionCommonService } from '../../transactions/services/transaction.common.service';
import { WebSocketEvent } from '../../websockets/websockets.enum';
import { WebSocketsGateway } from '../../websockets/websockets.gateway';
import { UpdateLootboxFavoriteBody } from '../dto/requests/body/update-lootbox-favorite.body';
import {
  FindLootboxesOpenHistoryUserQuery,
  FindLootboxesOpenHistoryUserQuerySort,
} from '../dto/requests/query/find-lootboxes-open-history.public.query';
import { FindLootboxesTopHistoryUserQuery } from '../dto/requests/query/find-lootboxes-top-history.public.query';
import { FindLootboxesPublicQuerySort } from '../dto/requests/query/find-lootboxes.public.query';
import { FindLootboxesUserQuery } from '../dto/requests/query/find-lootboxes.user.query';
import { LootboxFavoritePublicResponse } from '../dto/responses/lootbox-favorite.public.response';
import { LootboxIdentityPublicResponse } from '../dto/responses/lootbox-identity.public.response';
import { LootboxOpenHistoryUserResponse } from '../dto/responses/lootbox-open-history.user.response';

@Injectable()
export class LootboxesUserService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly websockets: WebSocketsGateway,
    private readonly transactionsService: TransactionCommonService,
  ) {}

  public async findAllLootboxes(
    userId: string,
    query: FindLootboxesUserQuery,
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

        favorites:
          typeof query.isFavorite === 'boolean'
            ? {
                some: query.isFavorite ? { userId, isFavorite: true } : Prisma.skip,
                none: !query.isFavorite ? { userId, isFavorite: true } : Prisma.skip,
              }
            : Prisma.skip,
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
      select: LootboxIdentityPublicResponse.prismaSelect(userId),
    });

    if (!lootbox) {
      throw new BadRequestException({ code: 'LOOTBOX_NOT_FOUND' });
    }

    return lootbox;
  }

  public async findOneLootboxBySlug(userId: string, lootboxSlug: string): Promise<LootboxIdentityPublicResponse> {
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
      userId,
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
      { where, orderBy: order[query.sort], select: LootboxOpenHistoryUserResponse.prismaSelect(userId) },
    );
  }

  public async findTopLootboxesHistory(
    userId: string,
    query: FindLootboxesTopHistoryUserQuery,
  ): Promise<PaginatedResponseShape<LootboxOpenHistoryUserResponse>> {
    const where: Prisma.LootboxOpenHistoryFindManyArgs['where'] = {
      userId,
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
        select: LootboxOpenHistoryUserResponse.prismaSelect(userId),
      }),
    ]);

    return { data, total };
  }

  public async findOneLootboxHistory(userId: string, historyId: string): Promise<LootboxOpenHistoryUserResponse> {
    const lootbox = await this.prisma.$.lootboxOpenHistory.findFirst({
      where: { id: historyId, userId },
      select: LootboxOpenHistoryUserResponse.prismaSelect(userId),
    });

    if (!lootbox) {
      throw new BadRequestException({ code: 'LOOTBOX_HISTORY_NOT_FOUND' });
    }

    return lootbox;
  }

  @MurLock(5000, 'lootboxes-open', 'userId')
  public async openLootbox(userId: string, lootboxId: string) {
    // generate pseudo-random ticket
    const randomTicket = crypto.randomInt(0, TICKETS_TOTAL_COUNT);

    // check lootbox
    const lootbox = await this.prisma.$.lootboxIdentity.findFirst({
      where: {
        lootbox: {
          id: lootboxId,
          isDeleted: false,
          user: {
            roles: { has: UserRole.CREATOR },
            isApproved: true,
            isDeleted: false,
            settings: { maintanceMode: false },
            store: { status: StoreStatus.ACTIVE },
          },
        },
      },
      select: {
        lootboxId: true,
        lootboxVersion: true,
        lootboxPrice: true,
        lootbox: { select: { id: true, user: { select: { store: { select: { id: true } } } } } },
      },
    });

    if (!lootbox) {
      throw new BadRequestException({ code: 'LOOTBOX_NOT_FOUND' });
    }
    if (!lootbox.lootbox.user.store) {
      throw new BadRequestException({ code: 'STORE_NOT_FOUND' });
    }

    // select match lootbox item
    const lootboxItem = await this.prisma.$.lootboxItem.findFirstOrThrow({
      orderBy: { lootboxVersion: Prisma.SortOrder.desc },
      select: {
        lootboxId: true,
        lootboxVersion: true,
        storeProduct: { select: { id: true, price: true } },
      },
      where: {
        lootboxId: lootbox.lootboxId,
        lootboxVersion: lootbox.lootboxVersion,
        ticketsStart: { lte: randomTicket },
        ticketsEnd: { gte: randomTicket },
        storeProduct: { isDeleted: false, status: ProductStatus.ACTIVE, store: { status: StoreStatus.ACTIVE } },
      },
    });

    // create transaction & inventory & history records
    const history = await this.prisma.$.$transaction(async (tx) => {
      const item = await tx.inventoryItem.create({
        select: { id: true },
        data: {
          userId: userId,
          price: lootboxItem.storeProduct.price,
          storeProductId: lootboxItem.storeProduct.id,
          source: InventoryItemSource.LOOTBOX,
        },
      });

      const transaction = await this.transactionsService.createWalletTransaction(
        {
          inventoryItemId: item.id,
          amount: lootbox.lootboxPrice,
          type: TransactionType.DEBIT,
          tag: TransactionTag.LOOTBOX,
        },
        { userId, storeId: lootbox.lootbox.user.store!.id, type: WalletType.STREAMER },
        tx,
      );

      return await tx.lootboxOpenHistory.create({
        select: LootboxOpenHistoryUserResponse.prismaSelect(userId),
        data: {
          userId: userId,
          ticketResult: randomTicket,

          lootboxId: lootboxItem.lootboxId,
          lootboxVersion: lootboxItem.lootboxVersion,

          inventoryItemId: item.id,
          transactionId: transaction.id,

          storeProductId: lootboxItem.storeProduct.id,
          productPrice: lootboxItem.storeProduct.price,
        },
      });
    });

    await this.websockets.sendToUser(history.userId, WebSocketEvent.INVENTORY_UPDATED);

    return history;
  }

  public async updateLootboxFavorite(
    userId: string,
    lootboxId: string,
    body: UpdateLootboxFavoriteBody,
  ): Promise<LootboxFavoritePublicResponse> {
    const lootbox = await this.prisma.$.lootbox.findFirst({
      where: { id: lootboxId },
      select: { id: true },
    });

    if (!lootbox) {
      throw new BadRequestException({ code: 'LOOTBOX_NOT_FOUND' });
    }

    return await this.prisma.$.lootboxFavorite.upsert({
      select: LootboxFavoritePublicResponse.prismaSelect(),
      where: { lootboxId_userId: { lootboxId: lootbox.id, userId } },
      create: { lootboxId: lootbox.id, userId, isFavorite: body.isFavorite ?? Prisma.skip },
      update: { lootboxId: lootbox.id, userId, isFavorite: body.isFavorite ?? Prisma.skip },
    });
  }
}
