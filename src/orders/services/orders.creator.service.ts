import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../../../libs/common/src';
import { OrderStatus, Prisma } from '../../../libs/common/src/prisma/.generated/client';
import { PaginatedResponseShape } from '../../../libs/common/src/shared/dto/response/paginated.response';
import { TransactionCommonService } from '../../transactions/services/transaction.common.service';
import { WebSocketEvent } from '../../websockets/websockets.enum';
import { WebSocketsGateway } from '../../websockets/websockets.gateway';
import { PatchOrderCreatorBody } from '../dto/requests/body/patch-order.creator.body';
import { FindOrdersCreatorQuery } from '../dto/requests/query/find-orders.creator.query';
import { FindOrdersUserQuerySort } from '../dto/requests/query/find-orders.user.query';
import { OrderCreatorResponse } from '../dto/responses/order.admin.response';

@Injectable()
export class OrdersCreatorService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly websockets: WebSocketsGateway,
    private readonly transactionsService: TransactionCommonService,
  ) {}

  public async findAllOrders(
    creatorId: string,
    query: FindOrdersCreatorQuery,
  ): Promise<PaginatedResponseShape<OrderCreatorResponse>> {
    const search: Prisma.ProductOrderWhereInput[] = [
      { product: { productName: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } } },
      { product: { store: { owner: { username: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } } } } },
    ];

    const where: Prisma.ProductOrderFindManyArgs['where'] = {
      OR: query.search ? search : Prisma.skip,
      income: { in: query.incomes ?? Prisma.skip },
      userId: { in: query.userIds ?? Prisma.skip },
      status: { in: query.statuses ?? Prisma.skip },
      product: {
        id: { in: query.productIds ?? Prisma.skip },
        storeId: { in: query.storeIds ?? Prisma.skip },
        type: { in: query.productTypes ?? Prisma.skip },
        store: { ownerId: { equals: creatorId, in: query.creatorIds ?? Prisma.skip } },
      },
    };

    const order: Record<FindOrdersUserQuerySort, Prisma.ProductOrderOrderByWithRelationInput> = {
      [FindOrdersUserQuerySort.ID]: { id: query.sortOrder },
      [FindOrdersUserQuerySort.INCOME]: { income: query.sortOrder },
      [FindOrdersUserQuerySort.CREATED_AT]: { createdAt: query.sortOrder },
      [FindOrdersUserQuerySort.UPDATED_AT]: { createdAt: query.sortOrder },
    };

    return await this.prisma.$.productOrder.findManyWithCount(
      { skip: query.skip, take: query.take },
      {
        where: where,
        orderBy: order[query.sort],
        select: OrderCreatorResponse.prismaSelect(),
      },
    );
  }

  public async findOneOrderById(creatorId: string, orderId: string): Promise<OrderCreatorResponse> {
    const order = await this.prisma.$.productOrder.findUnique({
      where: { id: orderId, product: { store: { ownerId: creatorId } } },
      select: OrderCreatorResponse.prismaSelect(),
    });

    if (!order) {
      throw new BadRequestException({ code: 'STORE_ORDER_NOT_FOUND' });
    }

    return order;
  }

  public async patchOneOrderById(
    creatorId: string,
    orderId: string,
    body: PatchOrderCreatorBody,
  ): Promise<OrderCreatorResponse> {
    return await this.prisma.$.$transaction(async (tx) => {
      const order = await tx.productOrder.findUnique({
        where: { id: orderId, product: { store: { ownerId: creatorId } } },
        select: { id: true, status: true, income: true, inventoryItemId: true },
      });

      if (!order) {
        throw new BadRequestException({ code: 'STORE_ORDER_NOT_FOUND' });
      }
      if (order.status === OrderStatus.CANCELLED) {
        throw new BadRequestException({ code: 'STORE_ORDER_CANCELLED' });
      }
      if (order.status === OrderStatus.COMPLETED) {
        throw new BadRequestException({ code: 'STORE_ORDER_NOT_FOUND_OR_CANNOT_BE_UPDATED' });
      }

      const updated = await tx.productOrder.update({
        where: { id: order.id },
        select: OrderCreatorResponse.prismaSelect(),
        data: {
          status: body.status ?? Prisma.skip,

          deliveryMethod: body.deliveryMethod ?? Prisma.skip,
          deliveryTimeFrom: body.deliveryTimeFrom ?? Prisma.skip,
          deliveryTimeTo: body.deliveryTimeTo ?? Prisma.skip,
          deliveryTrackingNumber: body.deliveryTrackingNumber ?? Prisma.skip,

          recipientName: body.recipientName ?? Prisma.skip,
          recipientEmail: body.recipientEmail ?? Prisma.skip,
          recipientPhone: body.recipientPhone ?? Prisma.skip,
          recipientCountryCode: body.recipientCountryCode ?? Prisma.skip,
          recipientCity: body.recipientCity ?? Prisma.skip,
          recipientPostalCode: body.recipientPostalCode ?? Prisma.skip,
          recipientAddressLineOne: body.recipientAddressLineOne ?? Prisma.skip,
          recipientAddressLineTwo: body.recipientAddressLineTwo ?? Prisma.skip,
          recipientPublicComment: body.recipientPublicComment ?? Prisma.skip,
          creatorPublicComment: body.creatorPublicComment ?? Prisma.skip,
          creatorPrivateComment: body.creatorPrivateComment ?? Prisma.skip,
        },
      });

      if (updated.status && updated.status === OrderStatus.CANCELLED) {
        const affected = await tx.inventoryItem.updateMany({
          where: {
            isDeleted: true,
            id: order.inventoryItemId,
            storeProduct: { store: { ownerId: creatorId } },
          },
          data: { isDeleted: false },
        });
        if (affected.count === 0) {
          throw new BadRequestException({ code: 'INVENTORY_ITEM_NOT_FOUND' });
        }
        await this.websockets.sendToUser(updated.userId, WebSocketEvent.INVENTORY_UPDATED);
      }

      return updated;
    });
  }
}
