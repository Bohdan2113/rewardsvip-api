import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../../../libs/common/src';
import { InventoryItemSource, Prisma, TransactionType } from '../../../libs/common/src/prisma/.generated/client';
import { PaginatedResponseShape } from '../../../libs/common/src/shared/dto/response/paginated.response';
import { WebSocketEvent } from '../../websockets/websockets.enum';
import { WebSocketsGateway } from '../../websockets/websockets.gateway';
import { UpdateInventoryItemCreatorBody } from '../dto/requests/body/update-inventory-item.creator.body';
import { CreateInventoryItemAdminParams } from '../dto/requests/params/create-inventory-item.admin.params';
import { FindInventoryItemsCreatorQuery } from '../dto/requests/query/find-inventory-items.creator.query';
import { FindInventoryItemsUserQuerySort } from '../dto/requests/query/find-inventory-items.user.query';
import { InventoryItemCreatorResponse } from '../dto/responses/inventory-item.creator.response';

@Injectable()
export class InventoriesAdminService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly websockets: WebSocketsGateway,
  ) {}

  public async findAllItems(
    query: FindInventoryItemsCreatorQuery,
  ): Promise<PaginatedResponseShape<InventoryItemCreatorResponse>> {
    const search: Prisma.InventoryItemWhereInput[] = [
      { user: { username: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } } },
      { storeProduct: { productName: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } } },
    ];

    const where: Prisma.InventoryItemFindManyArgs['where'] = {
      OR: query.search ? search : Prisma.skip,
      isDeleted: query.isDeleted ?? Prisma.skip,
      userId: { in: query.userIds ?? Prisma.skip },
      source: { in: query.sources ?? Prisma.skip },
      storeProductId: { in: query.productIds ?? Prisma.skip },
      storeProduct: { store: { ownerId: { in: query.creatorIds ?? Prisma.skip } } },
      orders: query.orderIds ? { some: { id: { in: query.orderIds } } } : Prisma.skip,
      transactions: { none: { type: TransactionType.CREDIT } },
      lootboxOpenHistory: query.lootboxIds ? { lootboxId: { in: query.lootboxIds } } : Prisma.skip,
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
        select: InventoryItemCreatorResponse.prismaSelect(),
      },
    );
  }

  public async findOneItemById(itemId: string): Promise<InventoryItemCreatorResponse> {
    const item = await this.prisma.$.inventoryItem.findUnique({
      select: InventoryItemCreatorResponse.prismaSelect(),
      where: { id: itemId, transactions: { none: { type: TransactionType.CREDIT } } },
    });

    if (!item) {
      throw new BadRequestException({ code: 'INVENTORY_ITEM_NOT_FOUND' });
    }

    return item;
  }

  public async createOneItem(params: CreateInventoryItemAdminParams): Promise<InventoryItemCreatorResponse> {
    const [product, subscription] = await Promise.all([
      this.prisma.$.storeProduct.findFirst({
        where: { id: params.productId, store: { ownerId: params.creatorId } },
        select: { id: true, price: true },
      }),
      this.prisma.$.subscription.findFirst({
        select: { id: true },
        where: { subscriberId: params.userId, subscribedToId: params.creatorId },
      }),
    ]);

    if (!product) {
      throw new BadRequestException({ code: 'STORE_PRODUCT_NOT_FOUND' });
    }
    if (!subscription) {
      throw new BadRequestException({ code: 'SUBSCRIPTION_NOT_FOUND' });
    }

    const item = await this.prisma.$.inventoryItem.create({
      select: InventoryItemCreatorResponse.prismaSelect(),
      data: {
        userId: params.userId,
        price: product.price,
        storeProductId: product.id,
        source: InventoryItemSource.ADMIN,
      },
    });

    await this.websockets.sendToUser(item.userId, WebSocketEvent.INVENTORY_UPDATED);

    return item;
  }

  public async updateOneItem(
    itemId: string,
    body: UpdateInventoryItemCreatorBody,
  ): Promise<InventoryItemCreatorResponse> {
    const item = await this.prisma.$.inventoryItem.findUnique({
      select: { id: true },
      where: { id: itemId, transactions: { none: { type: TransactionType.CREDIT } } },
    });

    if (!item) {
      throw new BadRequestException({ code: 'INVENTORY_ITEM_NOT_FOUND' });
    }

    const updated = await this.prisma.$.inventoryItem.update({
      where: { id: item.id },
      select: InventoryItemCreatorResponse.prismaSelect(),
      data: { price: body.price ?? Prisma.skip, isDeleted: body.isDeleted ?? Prisma.skip },
    });

    await this.websockets.sendToUser(updated.userId, WebSocketEvent.INVENTORY_UPDATED);

    return updated;
  }
}
