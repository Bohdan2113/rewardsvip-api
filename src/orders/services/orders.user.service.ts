import { BadRequestException, Injectable } from '@nestjs/common';
import { MurLock } from 'murlock';
import { PrismaService } from '../../../libs/common/src';
import {
  OrderIncome,
  OrderStatus,
  Prisma,
  ProductStatus,
  StoreStatus,
} from '../../../libs/common/src/prisma/.generated/client';
import { PaginatedResponseShape } from '../../../libs/common/src/shared/dto/response/paginated.response';
import { SupportTicketsCreatorService } from '../../support-tickets/services/support-tickets.creator.service';
import { WebSocketEvent } from '../../websockets/websockets.enum';
import { WebSocketsGateway } from '../../websockets/websockets.gateway';
import { CreateOrderUserBody } from '../dto/requests/body/create-order.user.body';
import { FindOrdersUserQuery, FindOrdersUserQuerySort } from '../dto/requests/query/find-orders.user.query';
import { OrderUserResponse } from '../dto/responses/order.user.response';
import { StoresNotificationsService } from './orders.notifications.service';

@Injectable()
export class OrdersUserService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly websockets: WebSocketsGateway,
    private readonly notificationsService: StoresNotificationsService,
    private readonly supportTicketsService: SupportTicketsCreatorService,
  ) {}

  public async findAllOrders(
    userId: string,
    query: FindOrdersUserQuery,
  ): Promise<PaginatedResponseShape<OrderUserResponse>> {
    const search: Prisma.ProductOrderWhereInput[] = [
      { product: { productName: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } } },
      { product: { store: { owner: { username: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } } } } },
    ];

    const where: Prisma.ProductOrderFindManyArgs['where'] = {
      userId: userId,
      OR: query.search ? search : Prisma.skip,
      status: { in: query.statuses ?? Prisma.skip },
      income: { in: query.incomes ?? Prisma.skip },
      product: {
        id: { in: query.productIds ?? Prisma.skip },
        storeId: { in: query.storeIds ?? Prisma.skip },
        type: { in: query.productTypes ?? Prisma.skip },
        store: { ownerId: { in: query.creatorIds ?? Prisma.skip } },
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
        select: OrderUserResponse.prismaSelect(),
      },
    );
  }

  public async findOneOrderById(userId: string, orderId: string): Promise<OrderUserResponse> {
    const order = await this.prisma.$.productOrder.findUnique({
      where: { id: orderId, userId: userId },
      select: OrderUserResponse.prismaSelect(),
    });

    if (!order) {
      throw new BadRequestException({ code: 'STORE_ORDER_NOT_FOUND' });
    }

    return order;
  }

  @MurLock(5000, 'inventory-item', 'body.inventoryItemId')
  public async createOrder(userId: string, body: CreateOrderUserBody): Promise<OrderUserResponse> {
    const inventoryItem = await this.prisma.$.inventoryItem.findFirst({
      where: { id: body.inventoryItemId, userId, isDeleted: false },
      select: { id: true, userId: true, storeProductId: true },
    });

    if (!inventoryItem) {
      throw new BadRequestException({ code: 'INVENTORY_ITEM_NOT_FOUND' });
    }

    const product = await this.prisma.$.storeProduct.findFirst({
      where: { id: inventoryItem.storeProductId, isDeleted: false },
      select: { id: true, status: true, price: true, store: { select: { id: true, ownerId: true, status: true } } },
    });

    if (!product || product.status !== ProductStatus.ACTIVE || product.store.status !== StoreStatus.ACTIVE) {
      throw new BadRequestException({ code: 'STORE_PRODUCT_NOT_FOUND' });
    }

    return await this.prisma.$.$transaction(async (tx) => {
      const claimed = await tx.inventoryItem.updateMany({
        where: { id: inventoryItem.id, userId, isDeleted: false, orders: { none: {} } },
        data: { isDeleted: true },
      });

      if (claimed.count !== 1) {
        throw new BadRequestException({ code: 'INVENTORY_ITEM_NOT_FOUND' });
      }

      const ticket = await this.supportTicketsService.createTicket(
        product.store.ownerId!,
        {
          userId: inventoryItem.userId,
          title: `Order created`,
          message: 'You have placed an order. Our manager will contact you to clarify the details.',
        },
        tx,
      );

      const created = await tx.productOrder.create({
        select: OrderUserResponse.prismaSelect(),
        data: {
          userId: userId,
          productId: product.id,
          supportTicketId: ticket.id,
          inventoryItemId: inventoryItem.id,

          status: OrderStatus.PENDING,
          income: OrderIncome.STORE,

          deliveryMethod: body.deliveryMethod ?? Prisma.skip,
          deliveryTimeFrom: body.deliveryTimeFrom ?? Prisma.skip,
          deliveryTimeTo: body.deliveryTimeTo ?? Prisma.skip,

          recipientName: body.recipientName,
          recipientEmail: body.recipientEmail,
          recipientPhone: body.recipientPhone,
          recipientCountryCode: body.recipientCountryCode ?? Prisma.skip,
          recipientCity: body.recipientCity ?? Prisma.skip,
          recipientPostalCode: body.recipientPostalCode ?? Prisma.skip,
          recipientAddressLineOne: body.recipientAddressLineOne ?? Prisma.skip,
          recipientAddressLineTwo: body.recipientAddressLineTwo ?? Prisma.skip,
          recipientPublicComment: body.recipientPublicComment ?? Prisma.skip,
        },
      });

      await this.websockets.sendToUser(userId, WebSocketEvent.INVENTORY_UPDATED);
      await this.notificationsService.sendStorePurchaseConfirmedNotification(created, tx);

      return created;
    });
  }
}
