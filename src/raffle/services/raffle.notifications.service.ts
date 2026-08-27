import { Prisma } from '@app/common/prisma/.generated/client';
import { NotificationType } from '@app/common/prisma/.generated/enums';
import { PrismaTransaction } from '@app/common/prisma/prisma.types';
import { Injectable } from '@nestjs/common';
import { DateTime } from 'luxon';
import { ConfigService, PrismaService } from '../../../libs/common/src';
import { NotificationsCommonService } from '../../notifications/services/notifications.common.service';

@Injectable()
export class RaffleNotificationsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
    private readonly notificationService: NotificationsCommonService,
  ) {}

  private getAppUrl(creatorUsername: string, raffleSlug: string) {
    return new URL(`/creator/${creatorUsername}/raffles/${raffleSlug}`, this.config.get('APP_FE_ORIGIN')).toString();
  }

  private getAppInventoryUrl() {
    return new URL(`/my-inventory`, this.config.get('APP_FE_ORIGIN')).toString();
  }

  public async sendRaffleNewNotification(
    raffle: Pick<Prisma.StoreRaffleModel, 'id'>,
    tx: PrismaTransaction = this.prisma.$,
  ): Promise<void> {
    const record = await tx.storeRaffle.findUniqueOrThrow({
      where: { id: raffle.id },
      select: {
        id: true,
        name: true,
        slug: true,
        endAt: true,
        owner: { select: { id: true, username: true, settings: { select: { siteSlug: true } } } },
      },
    });

    const subscribers = await tx.subscription.findMany({
      where: { subscribedToId: record.owner!.id },
      select: { subscriberId: true },
    });

    await this.notificationService.sendStandardNotification(
      NotificationType.RAFFLE_NEW,
      { raffleId: raffle.id },
      {
        raffleName: record.name,
        creatorUsername: record.owner!.username,
        hours: DateTime.fromJSDate(record.endAt).diffNow('hours').as('hours'),
        url: this.getAppUrl(record.owner!.settings!.siteSlug, record.slug),
      },
      subscribers.map((subscription) => subscription.subscriberId),
      tx,
    );
  }

  public async sendRaffleResultPostedNotification(
    raffle: Pick<Prisma.StoreRaffleModel, 'id'>,
    tx: PrismaTransaction = this.prisma.$,
  ): Promise<void> {
    const record = await tx.storeRaffle.findUniqueOrThrow({
      where: { id: raffle.id },
      select: {
        id: true,
        name: true,
        slug: true,
        raffleTicket: { select: { userId: true } },
        owner: { select: { id: true, username: true, settings: { select: { siteSlug: true } } } },
      },
    });

    await this.notificationService.sendStandardNotification(
      NotificationType.RAFFLE_RESULT_POSTED,
      { raffleId: record.id },
      {
        raffleName: record.name,
        url: this.getAppUrl(record.owner!.settings!.siteSlug, record.slug),
      },
      record.raffleTicket.map((ticket) => ticket.userId),
      tx,
    );
  }

  public async sendRaffleWonNotification(
    raffle: Pick<Prisma.StoreRaffleModel, 'id'>,
    tx: PrismaTransaction = this.prisma.$,
  ): Promise<void> {
    const record = await tx.storeRaffle.findUniqueOrThrow({
      where: { id: raffle.id },
      select: {
        id: true,
        name: true,
        slug: true,
        owner: { select: { id: true, username: true } },
        prize: { select: { id: true, productName: true } },
        raffleTicket: { select: { userId: true }, where: { isWinner: true } },
      },
    });

    await this.notificationService.sendStandardNotification(
      NotificationType.RAFFLE_WON,
      { raffleId: raffle.id, storeProductId: record.prize.id },
      {
        creatorUsername: record.owner!.username,
        prize: record.prize.productName,
        url: this.getAppInventoryUrl(),
      },
      record.raffleTicket.map((winner) => winner.userId),
      tx,
    );
  }
}
