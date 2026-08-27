import { PrismaService } from '@app/common';
import { NotificationEmailedType, NotificationType } from '@app/common/prisma/.generated/enums';
import { PrismaTransaction } from '@app/common/prisma/prisma.types';
import { Injectable } from '@nestjs/common';
import { WebSocketEvent } from 'src/websockets/websockets.enum';
import { WebSocketsGateway } from 'src/websockets/websockets.gateway';
import { UserMinimalResponse } from '../../auth/dto/responses/user.minimal.response';
import { SendgridService } from '../../sendgrid/sendgrid.service';
import { NotificationUserResponse } from '../dto/response/notification.user.response';
import {
  StandardNotificationPayload,
  StandardNotificationRelation,
  SystemNotificationPayload,
} from '../notifications.interface';

@Injectable()
export class NotificationsCommonService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly socket: WebSocketsGateway,
    private readonly sendgridService: SendgridService,
  ) {}

  private isEmailNotificationType(type: NotificationType): type is NotificationEmailedType {
    return (Object.values(NotificationEmailedType) as unknown[]).includes(type);
  }

  public sendSystemNotification(payload: SystemNotificationPayload, userIds: string[]): void {
    this.socket.sendToUsers(userIds, WebSocketEvent.SYSTEM_NOTIFICATION, payload);
  }

  public async sendStandardNotification<K extends NotificationType>(
    type: K,
    relations: Required<StandardNotificationRelation[K]>,
    meta: StandardNotificationPayload[K],
    userIds: string[],
    tx: PrismaTransaction = this.prisma.$,
  ): Promise<void> {
    const notifications = await tx.notification.createManyAndReturn({
      data: userIds.map((userId) => ({ type, userId, meta, ...relations })),
      select: {
        ...NotificationUserResponse.prismaSelect(),
        user: {
          select: {
            ...UserMinimalResponse.prismaSelect(),

            email: true,
            notificationUnsubscribes: { select: { type: true } },
          },
        },
      },
    });

    return notifications.forEach(async (payload) => {
      const unsubscribed = payload.user.notificationUnsubscribes.some((u) => u.type === payload.type);

      if (payload.user.email && !unsubscribed && this.isEmailNotificationType(payload.type)) {
        await this.sendgridService.sendEmail(payload.type, { email: payload.user.email, payload });
      }

      return this.socket.sendToUser(payload.user.id, WebSocketEvent.NOTIFICATION, payload);
    });
  }
}
