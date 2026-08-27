import { Prisma } from '@app/common/prisma/.generated/client';
import { NotificationType } from '@app/common/prisma/.generated/enums';
import { PrismaTransaction } from '@app/common/prisma/prisma.types';
import { Injectable } from '@nestjs/common';
import { ConfigService, PrismaService } from '../../../libs/common/src';
import { NotificationsCommonService } from '../../notifications/services/notifications.common.service';

@Injectable()
export class StoresNotificationsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
    private readonly notificationService: NotificationsCommonService,
  ) {}

  private getAppUrl(creatorUsername: string) {
    return new URL(`/creator/${creatorUsername}/store`, this.config.get('APP_FE_ORIGIN')).toString();
  }

  private getAppInventoryUrl() {
    return new URL(`/my-inventory`, this.config.get('APP_FE_ORIGIN')).toString();
  }

  public async sendStoreItemAvailableNotification(
    product: Pick<Prisma.StoreProductModel, 'id'>,
    tx: PrismaTransaction = this.prisma.$,
  ): Promise<void> {
    const record = await tx.storeProduct.findUniqueOrThrow({
      where: { id: product.id },
      select: {
        id: true,
        productName: true,
        store: {
          select: {
            owner: {
              select: {
                id: true,
                username: true,
                settings: { select: { siteSlug: true } },
              },
            },
          },
        },
      },
    });

    const subscribers = await tx.subscription.findMany({
      where: { subscribedToId: record.store.owner!.id },
      select: { subscriberId: true },
    });

    await this.notificationService.sendStandardNotification(
      NotificationType.STORE_ITEM_AVAILABLE,
      { storeProductId: record.id },
      {
        itemName: record.productName,
        creatorUsername: record.store.owner!.username,
        url: this.getAppUrl(record.store.owner!.settings!.siteSlug),
      },
      subscribers.map((subscriber) => subscriber.subscriberId),
      tx,
    );
  }

  public async sendStorePurchaseConfirmedNotification(
    order: Pick<Prisma.ProductOrderModel, 'id'>,
    tx: PrismaTransaction = this.prisma.$,
  ): Promise<void> {
    const record = await tx.productOrder.findUniqueOrThrow({
      where: { id: order.id },
      select: {
        id: true,
        userId: true,
        status: true,
        product: {
          select: {
            id: true,
            productName: true,
            store: { select: { owner: { select: { username: true } } } },
          },
        },
      },
    });

    await this.notificationService.sendStandardNotification(
      NotificationType.STORE_PURCHASE_CONFIRMED,
      { storeProductId: record.product.id },
      {
        itemName: record.product.productName,
        creatorUsername: record.product.store.owner!.username,
        url: this.getAppInventoryUrl(),
      },
      [record.userId!],
      tx,
    );
  }
}
