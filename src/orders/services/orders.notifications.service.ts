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

  private getAppInventoryUrl() {
    return new URL(`/my-inventory`, this.config.get('APP_FE_ORIGIN')).toString();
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
