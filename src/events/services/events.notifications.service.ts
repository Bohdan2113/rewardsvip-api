import { Prisma } from '@app/common/prisma/.generated/client';
import { NotificationType } from '@app/common/prisma/.generated/enums';
import { PrismaTransaction } from '@app/common/prisma/prisma.types';
import { Injectable } from '@nestjs/common';
import { DateTime } from 'luxon';
import { ConfigService, PrismaService } from '../../../libs/common/src';
import { NotificationsCommonService } from '../../notifications/services/notifications.common.service';

@Injectable()
export class EventsNotificationsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
    private readonly notificationService: NotificationsCommonService,
  ) {}

  private getAppUrl(creatorUsername: string) {
    return new URL(`/creator/${creatorUsername}/events`, this.config.get('APP_FE_ORIGIN')).toString();
  }

  public async sendEventNewNotification(
    event: Pick<Prisma.EventModel, 'id'>,
    tx: PrismaTransaction = this.prisma.$,
  ): Promise<void> {
    const record = await tx.event.findUniqueOrThrow({
      where: { id: event.id, isDeleted: false },
      select: {
        id: true,
        title: true,
        startingAt: true,
        user: { select: { id: true, username: true, settings: { select: { siteSlug: true } } } },
      },
    });

    const subscribers = await tx.subscription.findMany({
      where: { subscribedToId: record.user.id },
      select: { subscriberId: true },
    });

    await this.notificationService.sendStandardNotification(
      NotificationType.EVENT_NEW,
      { eventId: record.id },
      {
        eventName: record.title,
        creatorUsername: record.user.username,
        startingAt: record.startingAt.toISOString(),
        minutes: DateTime.fromJSDate(record.startingAt).diffNow('minutes').as('minutes'),
        url: this.getAppUrl(record.user.settings!.siteSlug),
      },
      subscribers.map((subscription) => subscription.subscriberId),
      tx,
    );
  }

  public async sendEventUpdatedNotification(
    event: Pick<Prisma.EventModel, 'id'>,
    tx: PrismaTransaction = this.prisma.$,
  ): Promise<void> {
    const record = await tx.event.findUniqueOrThrow({
      where: { id: event.id, isDeleted: false },
      select: { id: true, title: true, user: { select: { id: true, username: true } } },
    });
    const subscribers = await tx.subscription.findMany({
      where: { subscribedToId: record.user.id },
      select: { subscriberId: true },
    });

    await this.notificationService.sendStandardNotification(
      NotificationType.EVENT_UPDATED,
      { eventId: record.id },
      {
        eventName: record.title,
        url: this.getAppUrl(record.user.username),
      },
      subscribers.map((subscription) => subscription.subscriberId),
      tx,
    );
  }
}
