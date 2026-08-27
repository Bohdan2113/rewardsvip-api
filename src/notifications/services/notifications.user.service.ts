import { PrismaService } from '@app/common';
import { NotificationStatus, Prisma } from '@app/common/prisma/.generated/client';
import { Injectable, NotFoundException } from '@nestjs/common';
import { DeleteNotificationsUserBody } from '../dto/request/body/delete-notifications.user.body';
import { UnsubscribeNotificationsUserBody } from '../dto/request/body/unsubscribe-notifications.user.body';
import {
  FindNotificationsUserQuery,
  FindNotificationsUserQuerySort,
} from '../dto/request/query/find-notifications.user.query';
import { NotificationUnsubscribeUserResponse } from '../dto/response/notification-unsubscribe.user.response';
import { NotificationUserResponse } from '../dto/response/notification.user.response';

@Injectable()
export class NotificationsUserService {
  constructor(private readonly prisma: PrismaService) {}

  public async findAllNotifications(userId: string, query: FindNotificationsUserQuery) {
    const search: Prisma.NotificationWhereInput[] = [
      { event: { title: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } } },
      { leaderboard: { name: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } } },
      { raffle: { name: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } } },
      { storeChallenge: { title: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } } },
      { challenge: { storeChallenge: { title: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } } } },
      { storeProduct: { productName: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } } },
      { lootbox: { name: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } } },
      { offerExclusive: { title: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } } },
    ];

    const where: Prisma.NotificationFindManyArgs['where'] = {
      userId,
      OR: query.search ? search : Prisma.skip,
      type: { in: query.types ?? Prisma.skip },
      status: { in: query.statuses ?? Prisma.skip },
      createdAt: { gte: query.dateFrom ?? Prisma.skip, lte: query.dateTo ?? Prisma.skip },
    };

    const order: Record<FindNotificationsUserQuerySort, Prisma.NotificationOrderByWithRelationInput> = {
      [FindNotificationsUserQuerySort.TYPE]: { type: query.sortOrder },
      [FindNotificationsUserQuerySort.CREATED_AT]: { createdAt: query.sortOrder },
    };

    const notifications = await this.prisma.$.notification.findManyWithCount(
      { skip: query.skip, take: query.take },
      {
        where: where,
        orderBy: order[query.sort],
        select: NotificationUserResponse.prismaSelect(),
      },
    );

    await this.prisma.$.notification.updateMany({
      where: { id: { in: notifications.data.map((notification) => notification.id) } },
      data: { status: NotificationStatus.READ },
    });

    return notifications;
  }

  public async findOneNotification(userId: string, notificationId: string) {
    const notification = await this.prisma.$.notification.findUnique({
      where: { id: notificationId, userId },
      select: NotificationUserResponse.prismaSelect(),
    });

    if (!notification) {
      throw new NotFoundException({ code: 'NOTIFICATION_NOT_FOUND' });
    }

    return notification;
  }

  public async deleteAllNotifications(userId: string, body: DeleteNotificationsUserBody) {
    await this.prisma.$.notification.deleteMany({ where: { userId, id: { in: body.notificationIds ?? Prisma.skip } } });
  }

  public async getUnsubscribeNotifications(userId: string) {
    return await this.prisma.$.notificationUnsubscribe.findMany({
      where: { userId },
      select: NotificationUnsubscribeUserResponse.prismaSelect(),
    });
  }

  public async putUnsubscribeNotifications(userId: string, body: UnsubscribeNotificationsUserBody) {
    await this.prisma.$.$transaction(async (tx) => {
      await tx.notificationUnsubscribe.deleteMany({
        where: { userId, type: { notIn: body.types } },
      });

      await tx.notificationUnsubscribe.createMany({
        skipDuplicates: true,
        data: body.types.map((type) => ({ userId, type })),
      });
    });

    return await this.getUnsubscribeNotifications(userId);
  }
}
