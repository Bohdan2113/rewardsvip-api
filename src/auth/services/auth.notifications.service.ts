import { Prisma } from '@app/common/prisma/.generated/client';
import { NotificationType } from '@app/common/prisma/.generated/enums';
import { PrismaTransaction } from '@app/common/prisma/prisma.types';
import { Injectable } from '@nestjs/common';
import { ConfigService, PrismaService } from '../../../libs/common/src';
import { SystemNotificationPayload } from '../../notifications/notifications.interface';
import { NotificationsCommonService } from '../../notifications/services/notifications.common.service';

@Injectable()
export class AuthNotificationsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
    private readonly notificationService: NotificationsCommonService,
  ) {}

  private getAppUrl(): string {
    return new URL('/profile/settings', this.config.get('APP_FE_ORIGIN')).toString();
  }

  public async send2faEnabledNotification(
    user: Pick<Prisma.UserModel, 'id'>,
    tx: PrismaTransaction = this.prisma.$,
  ): Promise<void> {
    const record = await tx.user.findUniqueOrThrow({
      where: { id: user.id },
      select: { id: true, updatedAt: true },
    });

    await this.notificationService.sendStandardNotification(
      NotificationType.SYS_2FA_ENABLED,
      {},
      {
        url: this.getAppUrl(),
        date: record.updatedAt.toDateString(),
      },
      [user.id],
      tx,
    );
  }

  public async send2faDisabledNotification(
    user: Pick<Prisma.UserModel, 'id'>,
    tx: PrismaTransaction = this.prisma.$,
  ): Promise<void> {
    const record = await tx.user.findUniqueOrThrow({
      where: { id: user.id },
      select: { id: true, updatedAt: true },
    });

    await this.notificationService.sendStandardNotification(
      NotificationType.SYS_2FA_DISABLED,
      {},
      {
        url: this.getAppUrl(),
        date: record.updatedAt.toISOString(),
      },
      [user.id],
      tx,
    );
  }

  public async sendFauxAccountClaimedNotification(
    user: Pick<Prisma.UserModel, 'id'>,
    tx: PrismaTransaction = this.prisma.$,
  ): Promise<void> {
    const record = await tx.user.findUniqueOrThrow({
      where: { id: user.id },
      select: { id: true, updatedAt: true },
    });

    await this.notificationService.sendStandardNotification(
      NotificationType.FAUX_ACCOUNT_CLAIMED,
      {},
      { url: this.getAppUrl() },
      [user.id],
      tx,
    );
  }

  public async sendNewLoginNotification(
    session: Pick<Prisma.UserSessionModel, 'id'>,
    tx: PrismaTransaction = this.prisma.$,
  ): Promise<void> {
    const record = await tx.userSession.findUniqueOrThrow({
      where: { id: session.id },
      select: { userId: true, device: true, city: true, country: true, createdAt: true },
    });

    await this.notificationService.sendStandardNotification(
      NotificationType.SYS_NEW_LOGIN,
      {},
      {
        city: record.city,
        device: record.device,
        country: record.country,
        url: this.getAppUrl(),
        date: record.createdAt.toISOString(),
      },
      [record.userId],
      tx,
    );
  }

  public async sendSystemConnectedNotification(user: Pick<Prisma.UserModel, 'id'>, payload: SystemNotificationPayload) {
    await this.notificationService.sendSystemNotification(payload, [user.id]);
  }
}
