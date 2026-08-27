import { PrismaService, RedisService } from '@app/common';
import { BadRequestException, Injectable } from '@nestjs/common';
import crypto from 'crypto';
import { generateSecret, generateURI, verifySync } from 'otplib';
import { OAuthCommonResponse } from 'src/auth/dto/responses/oauth.common.response';
import { ProviderEnum, UserRole } from '../../../libs/common/src/prisma/.generated/enums';
import { SendgridService } from '../../sendgrid/sendgrid.service';
import { SetupTwoFactorUserResponse } from '../dto/responses/setup-two-factor.user.response';
import { AuthNotificationsService } from './auth.notifications.service';

@Injectable()
export class AuthUserService {
  constructor(
    private readonly redis: RedisService,
    private readonly prisma: PrismaService,
    private readonly sendgridService: SendgridService,
    private readonly authNotificationsService: AuthNotificationsService,
  ) {}

  private readonly sessionKey: string = '2FA_CODE';
  private readonly sessionTTL: number = 15 * 60;

  public async setupToptTwoFactor(userId: string): Promise<SetupTwoFactorUserResponse> {
    const user = await this.prisma.$.user.findUniqueOrThrow({
      where: { id: userId },
      select: { id: true, twoFactorToptEnabled: true },
    });

    if (user.twoFactorToptEnabled) {
      throw new BadRequestException({ code: 'AUTH_TWO_FACTOR_ALREADY_ENABLED' });
    }

    const updated = await this.prisma.$.user.update({
      where: { id: userId },
      select: {
        email: true,
        username: true,
        twoFactorToptSecret: true,
        twoFactorToptBackups: true,
      },
      data: {
        twoFactorToptSecret: generateSecret(),
        twoFactorToptBackups: Array.from({ length: 12 }, () => crypto.randomBytes(5).toString('hex').slice(0, 10)),
      },
    });

    return {
      secret: updated.twoFactorToptSecret!,
      backupCodes: updated.twoFactorToptBackups,
      otpauthUrl: generateURI({
        label: 'Rewards.gg',
        issuer: updated.email ?? updated.username,
        secret: updated.twoFactorToptSecret!,
      }),
    };
  }

  public async enableToptTwoFactor(userId: string, code: string) {
    const user = await this.prisma.$.user.findUniqueOrThrow({
      where: { id: userId },
      select: { id: true, twoFactorToptSecret: true, twoFactorToptEnabled: true },
    });

    if (user.twoFactorToptEnabled) {
      throw new BadRequestException({ code: 'AUTH_TWO_FACTOR_ALREADY_ENABLED' });
    }
    if (!user.twoFactorToptSecret) {
      throw new BadRequestException({ code: 'AUTH_TWO_FACTOR_SECRET_NOT_SET' });
    }
    if (!verifySync({ token: code, secret: user.twoFactorToptSecret, epochTolerance: 30 }).valid) {
      throw new BadRequestException({ code: 'AUTH_TWO_FACTOR_CODE_INVALID' });
    }

    await this.prisma.$.$transaction(async (tx) => {
      await tx.user.update({
        select: { id: true },
        where: { id: user.id },
        data: { twoFactorToptEnabled: true },
      });

      await this.authNotificationsService.send2faEnabledNotification(user, tx);
    });
  }

  public async disableToptByBackupCode(userId: string, backupCode: string) {
    const user = await this.prisma.$.user.findUniqueOrThrow({
      where: { id: userId },
      select: { id: true, twoFactorToptSecret: true, twoFactorToptEnabled: true, twoFactorToptBackups: true },
    });

    if (!user.twoFactorToptEnabled) {
      throw new BadRequestException({ code: 'AUTH_TWO_FACTOR_NOT_ENABLED' });
    }
    if (!user.twoFactorToptSecret) {
      throw new BadRequestException({ code: 'AUTH_TWO_FACTOR_SECRET_NOT_SET' });
    }
    if (!user.twoFactorToptBackups.includes(backupCode)) {
      throw new BadRequestException({ code: 'AUTH_TWO_FACTOR_BACKUP_CODE_INVALID' });
    }

    await this.prisma.$.$transaction(async (tx) => {
      await tx.user.update({
        select: { id: true },
        where: { id: user.id },
        data: { twoFactorToptEnabled: false, twoFactorToptSecret: null, twoFactorToptBackups: [] },
      });

      await this.authNotificationsService.send2faDisabledNotification(user, tx);
    });
  }

  public async disableToptTwoFactor(userId: string, code: string) {
    const user = await this.prisma.$.user.findUniqueOrThrow({
      where: { id: userId },
      select: { id: true, twoFactorToptSecret: true, twoFactorToptEnabled: true },
    });

    if (!user.twoFactorToptEnabled) {
      throw new BadRequestException({ code: 'AUTH_TWO_FACTOR_NOT_ENABLED' });
    }
    if (!user.twoFactorToptSecret) {
      throw new BadRequestException({ code: 'AUTH_TWO_FACTOR_SECRET_NOT_SET' });
    }
    if (!verifySync({ token: code, secret: user.twoFactorToptSecret, epochTolerance: 30 }).valid) {
      throw new BadRequestException({ code: 'AUTH_TWO_FACTOR_CODE_INVALID' });
    }

    await this.prisma.$.$transaction(async (tx) => {
      await tx.user.update({
        select: { id: true },
        where: { id: user.id },
        data: {
          twoFactorToptEnabled: false,
          twoFactorToptSecret: null,
          twoFactorToptBackups: [],
          sessionVersion: { increment: 1 },
        },
      });

      await this.authNotificationsService.send2faDisabledNotification(user, tx);
    });
  }

  public async verifyToptBackupCode(userId: string, backupCode: string) {
    const user = await this.prisma.$.user.findUniqueOrThrow({
      where: { id: userId },
      select: { id: true, twoFactorToptBackups: true, twoFactorToptEnabled: true, twoFactorToptSecret: true },
    });

    if (!user.twoFactorToptEnabled) {
      throw new BadRequestException({ code: 'AUTH_TWO_FACTOR_NOT_ENABLED' });
    }
    if (!user.twoFactorToptSecret) {
      throw new BadRequestException({ code: 'AUTH_TWO_FACTOR_SECRET_NOT_SET' });
    }
    if (!user.twoFactorToptBackups.includes(backupCode)) {
      throw new BadRequestException({ code: 'AUTH_TWO_FACTOR_BACKUP_CODE_INVALID' });
    }

    await this.prisma.$.user.update({
      select: { id: true },
      where: { id: user.id },
      data: { twoFactorToptBackups: user.twoFactorToptBackups.filter((code) => code !== backupCode) },
    });
  }

  public async verifyToptTwoFactor(userId: string, code: string) {
    const user = await this.prisma.$.user.findUniqueOrThrow({
      where: { id: userId },
      select: { id: true, twoFactorToptSecret: true, twoFactorToptEnabled: true },
    });

    if (!user.twoFactorToptEnabled) {
      throw new BadRequestException({ code: 'AUTH_TWO_FACTOR_NOT_ENABLED' });
    }
    if (!user.twoFactorToptSecret) {
      throw new BadRequestException({ code: 'AUTH_TWO_FACTOR_SECRET_NOT_SET' });
    }
    if (!verifySync({ token: code, secret: user.twoFactorToptSecret, epochTolerance: 30 }).valid) {
      throw new BadRequestException({ code: 'AUTH_TWO_FACTOR_CODE_INVALID' });
    }
  }

  public async sendEmailTwoFactorCode(userId: string, code = crypto.randomInt(111111, 999999)) {
    const user = await this.prisma.$.user.findUniqueOrThrow({
      where: { id: userId },
      select: { email: true, username: true, twoFactorEmailEnabled: true },
    });

    if (!user.email) {
      throw new BadRequestException({ code: 'USER_EMAIL_NOT_SET' });
    }

    await this.redis.client.setex(`${this.sessionKey}:${userId}`, this.sessionTTL, code);

    await this.sendgridService.sendEmail('TWO_FACTOR_EMAIL_CODE', {
      email: user.email,
      payload: { code, username: user.username },
    });
  }

  public async enableEmailTwoFactor(userId: string, code: string) {
    const existsCode = await this.redis.client.get(`${this.sessionKey}:${userId}`);

    const user = await this.prisma.$.user.findUniqueOrThrow({
      where: { id: userId },
      select: { id: true, twoFactorEmailEnabled: true },
    });

    if (user.twoFactorEmailEnabled) {
      throw new BadRequestException({ code: 'AUTH_TWO_FACTOR_ALREADY_ENABLED' });
    }
    if (code !== existsCode) {
      throw new BadRequestException({ code: 'USER_EMAIL_TWO_FACTOR_CODE_INVALID' });
    }

    await this.prisma.$.$transaction(async (tx) => {
      await tx.user.update({
        select: { id: true },
        where: { id: user.id },
        data: { emailVerified: true, twoFactorEmailEnabled: true, sessionVersion: { increment: 1 } },
      });

      await this.authNotificationsService.send2faEnabledNotification(user, tx);
    });
  }

  public async disableEmailTwoFactor(userId: string, code: string) {
    const existsCode = await this.redis.client.get(`${this.sessionKey}:${userId}`);

    const user = await this.prisma.$.user.findUniqueOrThrow({
      where: { id: userId },
      select: { id: true, roles: true, twoFactorEmailEnabled: true },
    });

    if (!user.twoFactorEmailEnabled) {
      throw new BadRequestException({ code: 'AUTH_TWO_FACTOR_NOT_ENABLED' });
    }
    if (user.roles.includes(UserRole.ADMIN)) {
      throw new BadRequestException({ code: 'TWO_FACTOR_GLOBAL_ADMIN_CANNOT_BE_DISABLED' });
    }
    if (existsCode !== code) {
      throw new BadRequestException({ code: 'AUTH_TWO_FACTOR_CODE_INVALID' });
    }

    await this.prisma.$.$transaction(async (tx) => {
      await tx.user.update({
        select: { id: true },
        where: { id: user.id },
        data: { twoFactorEmailEnabled: false },
      });

      await this.authNotificationsService.send2faDisabledNotification(user, tx);
    });
  }

  public async verifyEmailTwoFactorCode(userId: string, code: string) {
    const existsCode = await this.redis.client.get(`${this.sessionKey}:${userId}`);

    if (code !== existsCode) {
      throw new BadRequestException({ code: 'USER_EMAIL_TWO_FACTOR_CODE_INVALID' });
    }

    await this.redis.client.del(`${this.sessionKey}:${userId}`);
  }

  public async disconnectOAuthToken(userId: string, provider: ProviderEnum): Promise<OAuthCommonResponse> {
    const token = await this.prisma.$.oAuthToken.findFirst({
      where: { userId, provider },
      select: { provider: true, userId: true, user: { select: { password: true, email: true } } },
    });

    if (!token) {
      throw new BadRequestException({ code: 'OAUTH_TOKEN_NOT_FOUND' });
    }
    if (!token.user.email) {
      throw new BadRequestException({ code: 'OAUTH_EMAIL_MUST_BE_SET' });
    }
    if (!token.user.password) {
      throw new BadRequestException({ code: 'OAUTH_PASSWORD_MUST_BE_SET' });
    }

    return await this.prisma.$.oAuthToken.delete({
      select: OAuthCommonResponse.prismaSelect(),
      where: { provider_userId: { provider: token.provider, userId: token.userId } },
    });
  }
}
