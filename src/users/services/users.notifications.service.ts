import { NotificationType, ProviderEnum } from '@app/common/prisma/.generated/enums';
import { PrismaTransaction } from '@app/common/prisma/prisma.types';
import { Injectable } from '@nestjs/common';
import { ConfigService, PrismaService } from '../../../libs/common/src';
import { Prisma } from '../../../libs/common/src/prisma/.generated/client';
import { SystemNotificationActionEnum } from '../../notifications/notifications.enum';
import { NotificationsCommonService } from '../../notifications/services/notifications.common.service';

@Injectable()
export class UsersNotificationsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
    private readonly notificationService: NotificationsCommonService,
  ) {}

  private getAppUrl() {
    return new URL(`/profile/settings`, this.config.get('APP_FE_ORIGIN')).toString();
  }

  public async sendEmailChangedNotification(
    user: Pick<Prisma.UserModel, 'id'>,
    oldEmail: string,
    tx: PrismaTransaction = this.prisma.$,
  ): Promise<void> {
    const currentUser = await tx.user.findUniqueOrThrow({
      where: { id: user.id },
      select: { id: true, email: true },
    });

    await this.notificationService.sendStandardNotification(
      NotificationType.SYS_EMAIL_CHANGED,
      {},
      {
        newEmail: currentUser.email!,
        oldEmail,
        url: this.getAppUrl(),
      },
      [currentUser.id],
      tx,
    );
  }

  public async sendPasswordChangedNotification(
    user: Pick<Prisma.UserModel, 'id'>,
    tx: PrismaTransaction = this.prisma.$,
  ): Promise<void> {
    const record = await tx.user.findUniqueOrThrow({
      where: { id: user.id },
      select: { id: true, updatedAt: true },
    });

    await this.notificationService.sendStandardNotification(
      NotificationType.SYS_PASSWORD_CHANGED,
      {},
      {
        url: this.getAppUrl(),
        date: record.updatedAt.toISOString(),
      },
      [record.id],
      tx,
    );
  }

  public async sendSystemEmailConfirmedNotification(user: Pick<Prisma.UserModel, 'id'>): Promise<void> {
    this.notificationService.sendSystemNotification(
      { provider: ProviderEnum.LOCAL, action: SystemNotificationActionEnum.CONFIRMED },
      [user.id],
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
}
