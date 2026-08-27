import { PrismaTransaction } from '@app/common/prisma/prisma.types';
import { BadRequestException, Injectable } from '@nestjs/common';
import { MurLock } from 'murlock';
import { PrismaService } from '../../../libs/common/src';
import { Prisma, TransactionTag, TransactionType, WalletType } from '../../../libs/common/src/prisma/.generated/client';
import { PaginatedResponseShape } from '../../../libs/common/src/shared/dto/response/paginated.response';
import { TransactionCommonService } from '../../transactions/services/transaction.common.service';
import { WebSocketEvent } from '../../websockets/websockets.enum';
import { WebSocketsGateway } from '../../websockets/websockets.gateway';
import { SellInventoryItemsUserBody } from '../dto/requests/body/sell-inventory-items.user.body';
import {
  FindInventoryItemsUserQuery,
  FindInventoryItemsUserQuerySort,
} from '../dto/requests/query/find-inventory-items.user.query';
import { InventoryItemUserResponse } from '../dto/responses/inventory-item.user.response';

@Injectable()
export class InventoriesUserService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly websockets: WebSocketsGateway,
    private readonly transactionService: TransactionCommonService,
  ) {}

  public async findAllItems(
    userId: string,
    query: FindInventoryItemsUserQuery,
  ): Promise<PaginatedResponseShape<InventoryItemUserResponse>> {
    const search: Prisma.InventoryItemWhereInput[] = [
      { storeProduct: { productName: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } } },
    ];

    const where: Prisma.InventoryItemFindManyArgs['where'] = {
      userId: userId,
      isDeleted: false,
      OR: query.search ? search : Prisma.skip,
      source: { in: query.sources ?? Prisma.skip },
      storeProductId: { in: query.productIds ?? Prisma.skip },
      orders: query.orderIds ? { some: { id: { in: query.orderIds } } } : Prisma.skip,
      lootboxOpenHistory: query.lootboxIds ? { lootboxId: { in: query.lootboxIds } } : Prisma.skip,
      storeProduct: { store: query.creatorIds ? { ownerId: { in: query.creatorIds } } : Prisma.skip },
    };

    const order: Record<FindInventoryItemsUserQuerySort, Prisma.InventoryItemOrderByWithRelationInput> = {
      [FindInventoryItemsUserQuerySort.ID]: { id: query.sortOrder },
      [FindInventoryItemsUserQuerySort.PRICE]: { price: query.sortOrder },
      [FindInventoryItemsUserQuerySort.CREATED_AT]: { createdAt: query.sortOrder },
      [FindInventoryItemsUserQuerySort.UPDATED_AT]: { createdAt: query.sortOrder },
    };

    return await this.prisma.$.inventoryItem.findManyWithCount(
      { skip: query.skip, take: query.take },
      {
        where: where,
        orderBy: order[query.sort],
        select: InventoryItemUserResponse.prismaSelect(),
      },
    );
  }

  public async findOneItemById(userId: string, itemId: string): Promise<InventoryItemUserResponse> {
    const item = await this.prisma.$.inventoryItem.findUnique({
      where: { id: itemId, userId: userId, isDeleted: false },
      select: InventoryItemUserResponse.prismaSelect(),
    });

    if (!item) {
      throw new BadRequestException({ code: 'INVENTORY_ITEM_NOT_FOUND' });
    }

    return item;
  }

  @MurLock(5000, 'inventory-sell', 'userId')
  public async sellItems(userId: string, body: SellInventoryItemsUserBody): Promise<InventoryItemUserResponse[]> {
    return await this.prisma.$.$transaction(async (tx) => {
      for (const itemId of new Set(body.itemIds)) {
        await this.sellItem(userId, itemId, tx);
      }

      await this.websockets.sendToUser(userId, WebSocketEvent.INVENTORY_UPDATED);

      return await tx.inventoryItem.findMany({
        where: { id: { in: body.itemIds } },
        select: InventoryItemUserResponse.prismaSelect(),
      });
    });
  }

  @MurLock(5000, 'inventory-item', 'itemId')
  private async sellItem(userId: string, itemId: string, tx: PrismaTransaction): Promise<void> {
    const item = await tx.inventoryItem.findFirst({
      where: { id: itemId, userId, isDeleted: false },
      select: { id: true, price: true, storeProduct: { select: { storeId: true } } },
    });

    if (!item) {
      throw new BadRequestException({ code: 'INVENTORY_ITEM_NOT_FOUND' });
    }

    const deleted = await tx.inventoryItem.updateMany({
      data: { isDeleted: true },
      where: { id: item.id, userId, isDeleted: false, orders: { none: {} } },
    });

    if (deleted.count !== 1) {
      throw new BadRequestException({ code: 'INVENTORY_ITEM_NOT_FOUND' });
    }

    await this.transactionService.createWalletTransaction(
      { type: TransactionType.CREDIT, tag: TransactionTag.INVENTORY, amount: item.price, inventoryItemId: item.id },
      { type: WalletType.STREAMER, userId, storeId: item.storeProduct.storeId },
      tx,
    );

    await tx.lootboxOpenHistory.updateMany({
      data: { isSold: true },
      where: { inventoryItemId: item.id, isSold: false },
    });
  }
}
