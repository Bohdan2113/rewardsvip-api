import { Prisma } from '@app/common/prisma/.generated/client';
import { AdminPermission, NotificationType, SupportTicketType } from '@app/common/prisma/.generated/enums';
import { PrismaTransaction } from '@app/common/prisma/prisma.types';
import { Injectable } from '@nestjs/common';
import { ConfigService, PrismaService } from '../../../libs/common/src';
import { NotificationsCommonService } from '../../notifications/services/notifications.common.service';

@Injectable()
export class SupportTicketsNotificationsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
    private readonly notificationService: NotificationsCommonService,
  ) {}

  private getCreatorTicketUrl(ticketId: string): string {
    return new URL(`/support-tickets/${ticketId}`, this.config.get('APP_FE_ORIGIN')).toString();
  }

  private getAdminTicketUrl(ticketId: string): string {
    return new URL(`/support-tickets/${ticketId}`, this.config.get('APP_FE_ORIGIN_ADMIN')).toString();
  }

  public async notifyOnNewTicket(
    ticket: Pick<Prisma.SupportTicketModel, 'id'>,
    tx: PrismaTransaction = this.prisma.$,
  ): Promise<void> {
    const record = await tx.supportTicket.findUnique({
      where: { id: ticket.id },
      select: { id: true, title: true, type: true, creatorId: true },
    });

    if (!record) {
      return;
    }

    const receivers = await tx.user.findMany({
      select: { id: true },
      where: {
        email: { not: null },
        AND:
          record.type === SupportTicketType.CREATOR
            ? { id: record.creatorId! }
            : { adminPermissions: { has: AdminPermission.TICKETS_MANAGEMENT } },
      },
    });

    await this.notificationService.sendStandardNotification(
      NotificationType.SUPPORT_TICKET_NEW,
      {},
      {
        title: record.title,
        url:
          record.type === SupportTicketType.CREATOR
            ? this.getCreatorTicketUrl(record.id)
            : this.getAdminTicketUrl(record.id),
      },
      receivers.map((receiver) => receiver.id),
      tx,
    );
  }

  public async notifyOnAssignment(
    ticket: Pick<Prisma.SupportTicketModel, 'id'>,
    tx: PrismaTransaction = this.prisma.$,
  ): Promise<void> {
    const record = await tx.supportTicket.findUnique({
      where: { id: ticket.id },
      select: { id: true, type: true, title: true, assignedStaff: { select: { memberId: true } } },
    });

    if (!record || !record.assignedStaff) {
      return;
    }

    await this.notificationService.sendStandardNotification(
      NotificationType.SUPPORT_TICKET_ASSIGNED,
      {},
      {
        title: record.title,
        url: this.getCreatorTicketUrl(record.id),
      },
      [record.assignedStaff.memberId],
      tx,
    );
  }
}
