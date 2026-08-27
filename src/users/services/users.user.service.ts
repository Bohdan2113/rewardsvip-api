import { PrismaTransaction } from '@app/common/prisma/prisma.types';
import { BadRequestException, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import bcrypt from 'bcrypt';
import { Request } from 'express';
import { checkProfanity } from 'glin-profanity';
import { ChallengesService } from 'src/challenges/services/challenges.service';
import { ConfigService, PrismaService } from '../../../libs/common/src';
import {
  ChallengeType,
  Prisma,
  UserCryptoAddressType,
  UserRole,
} from '../../../libs/common/src/prisma/.generated/client';
import { FileType } from '../../files/files.enum';
import { FilesService } from '../../files/files.service';
import { SendgridService } from '../../sendgrid/sendgrid.service';
import { ChangePasswordUserBody } from '../dto/requests/body/change-password.user.body';
import { CloseUserSessionsBody } from '../dto/requests/body/close-user-sessions.creator.body';
import { PatchProfileUserBody } from '../dto/requests/body/patch-profile.user.body';
import { VerifyEmailConfirmPrivateBody } from '../dto/requests/body/verify-email-confirm.public.body';
import { UserStatisticUserResponse } from '../dto/responses/user-statistic.user.response';
import { UserUserResponse } from '../dto/responses/user.user.response';
import { EmailChangeIntentJwtPayload, VerifyEmailConfirmJwtPayload, VerifyEmailJwtPayload } from '../users.type';
import { UsersCreatorService } from './users.creator.service';
import { UsersNotificationsService } from './users.notifications.service';

@Injectable()
export class UsersUserService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly filesService: FilesService,
    private readonly config: ConfigService,
    private readonly sendgridService: SendgridService,
    private readonly challengeService: ChallengesService,
    private readonly usersNotificationsService: UsersNotificationsService,
    private readonly usersCreatorService: UsersCreatorService,
  ) {}

  public async findProfile(userId: string): Promise<UserUserResponse> {
    const profile = await this.prisma.$.user.findUnique({
      select: UserUserResponse.prismaSelect(),
      where: { id: userId, roles: { has: UserRole.USER } },
    });

    if (!profile) {
      throw new BadRequestException({ code: 'USER_NOT_FOUND' });
    }

    return profile;
  }

  public async patchProfile(userId: string, body: PatchProfileUserBody): Promise<UserUserResponse> {
    const user = await this.prisma.$.user.findUnique({
      select: { id: true },
      where: { id: userId, roles: { has: UserRole.USER } },
    });

    if (!user) {
      throw new BadRequestException({ code: 'USER_NOT_FOUND' });
    }

    if (typeof body.username === 'string') {
      const exists = await this.prisma.$.user.findFirst({
        select: { id: true },
        where: { id: { not: user.id }, username: { equals: body.username, mode: 'insensitive' } },
      });

      if (exists) {
        throw new BadRequestException({ code: 'USER_EXISTS', message: 'Username already exists' });
      }
      if (checkProfanity(body.username, this.config.getProfanityOptions()).containsProfanity) {
        throw new BadRequestException({ code: 'USER_USERNAME_CONTAINS_PROHIBITED_WORDS' });
      }
    }

    const avatarUrl = body.avatar ? await this.filesService.uploadFile(FileType.AVATATS, body.avatar) : Prisma.skip;

    const updatedUser = await this.prisma.$.$transaction(async (tx) => {
      const updatedUser = await tx.user.update({
        select: UserUserResponse.prismaSelect(),
        where: { id: user.id },

        data: {
          username: body.username ?? Prisma.skip,
          avatarUrl: body.avatar === null ? null : avatarUrl,
          onboardingCompleted: body.onboardingCompleted ?? Prisma.skip,
          walletUsdtERC20: typeof body.walletUsdtERC20 !== 'undefined' ? body.walletUsdtERC20 : Prisma.skip,
          walletUsdtTRC20: typeof body.walletUsdtTRC20 !== 'undefined' ? body.walletUsdtTRC20 : Prisma.skip,
        },
      });

      if (body.walletUsdtERC20 && updatedUser.walletUsdtERC20) {
        await tx.userCryptoAddress.createMany({
          skipDuplicates: true,
          data: {
            userId: updatedUser.id,
            address: updatedUser.walletUsdtERC20,
            type: UserCryptoAddressType.USDT_ERC20,
          },
        });
      }
      if (body.walletUsdtTRC20 && updatedUser.walletUsdtTRC20) {
        await tx.userCryptoAddress.createMany({
          skipDuplicates: true,
          data: {
            userId: updatedUser.id,
            address: updatedUser.walletUsdtTRC20,
            type: UserCryptoAddressType.USDT_TRC20,
          },
        });
      }

      await this.challengeService.challengeProgress(ChallengeType.PROFILE, { userId }, tx);

      return updatedUser;
    });

    return updatedUser;
  }

  public async deleteProfile(userId: string): Promise<UserUserResponse> {
    const profile = await this.prisma.$.user.findFirst({
      select: { id: true },
      where: { id: userId, username: { not: 'System' } },
    });

    if (!profile) {
      throw new BadRequestException({ code: 'USER_NOT_FOUND' });
    }

    return await this.prisma.$.user.delete({
      select: UserUserResponse.prismaSelect(),
      where: { id: profile.id },
    });
  }

  public async findProfileStatistics(userId: string): Promise<UserStatisticUserResponse> {
    const statistic = await this.prisma.$.userStatistic.findFirst({
      select: UserStatisticUserResponse.prismaSelect(),
      where: { userId },
    });

    if (!statistic) {
      throw new BadRequestException({ code: 'USER_NOT_FOUND' });
    }

    return statistic;
  }

  public async changePassword(userId: string, body: ChangePasswordUserBody): Promise<UserUserResponse> {
    const user = await this.prisma.$.user.findUnique({
      select: { id: true, password: true },
      where: { id: userId, roles: { has: UserRole.USER } },
    });

    if (!user) {
      throw new BadRequestException({ code: 'USER_NOT_FOUND' });
    }

    if (user.password && !(await bcrypt.compare(String(body.previousPassword), user.password))) {
      throw new BadRequestException({ code: 'PASSWORD_MISSMATCH' });
    }

    return await this.prisma.$.$transaction(async (tx) => {
      const updatedUser = await tx.user.update({
        select: UserUserResponse.prismaSelect(),
        where: { id: user.id },
        data: { password: await bcrypt.hash(body.updatedPassword, 10), sessionVersion: { increment: 1 } },
      });

      await this.usersNotificationsService.sendPasswordChangedNotification(user, tx);

      return updatedUser;
    });
  }

  public async verifyEmailSend(userId: string, domain: string, tx: PrismaTransaction = this.prisma.$) {
    const user = await tx.user.findUnique({
      select: { id: true, email: true, emailVerified: true, username: true },
      where: { id: userId, roles: { has: UserRole.USER } },
    });

    if (!user || !user.email) {
      throw new BadRequestException({ code: 'USER_NOT_FOUND' });
    }
    if (user.emailVerified) {
      throw new BadRequestException({ code: 'USER_EMAIL_ALREADY_VERIFIED' });
    }

    const jwt = await this.jwtService.signAsync({ ...user, purpose: 'verify-email' } satisfies VerifyEmailJwtPayload);

    return await this.sendVerifyEmail({ email: user.email, username: user.username, jwt, domain });
  }

  public async requestEmailChange(userId: string, newEmail: string, domain: string) {
    const user = await this.prisma.$.user.findUnique({
      select: { id: true, email: true, emailVerified: true, username: true },
      where: { id: userId, roles: { has: UserRole.USER } },
    });

    if (!user) {
      throw new BadRequestException({ code: 'USER_NOT_FOUND' });
    }

    const targetEmail = newEmail.toLowerCase();

    const exists = await this.prisma.$.user.findFirst({
      select: { id: true },
      where: { id: { not: user.id }, email: { equals: targetEmail, mode: 'insensitive' } },
    });

    if (exists) {
      throw new BadRequestException({ code: 'USER_EXISTS', message: 'Email already exists' });
    }

    if (user.email && user.email.toLowerCase() === targetEmail && user.emailVerified) {
      throw new BadRequestException({ code: 'USER_EXISTS', message: 'Email already in use' });
    }

    // No current email or current email unverified: switch immediately and verify the new email.
    if (!user.email || !user.emailVerified) {
      // Only notify about a change when an actual previous email is being replaced.
      const isEmailChange = !!user.email && user.email.toLowerCase() !== targetEmail;

      return await this.prisma.$.$transaction(async (tx) => {
        const updatedUser = await tx.user.update({
          select: UserUserResponse.prismaSelect(),
          data: { email: targetEmail, emailVerified: false },
          where: { id: user.id },
        });

        if (isEmailChange) {
          await this.usersNotificationsService.sendEmailChangedNotification(user, user.email!, tx);
        }

        const jwt = await this.jwtService.signAsync({
          id: updatedUser.id,
          email: targetEmail,
          purpose: 'verify-email',
        } satisfies VerifyEmailJwtPayload);

        await this.sendVerifyEmail({ email: targetEmail, username: updatedUser.username, jwt, domain });

        return updatedUser;
      });
    }

    // Current email verified: do NOT switch. Send a confirmation link to the OLD email.
    const jwt = await this.jwtService.signAsync(
      {
        id: user.id,
        oldEmail: user.email,
        newEmail: targetEmail,
        purpose: 'verify-email-change-intent',
      } satisfies EmailChangeIntentJwtPayload,
      { expiresIn: 15 * 60 },
    );

    await this.sendVerifyEmail({ email: user.email, username: user.username, jwt, domain });

    return await this.findProfile(user.id);
  }

  public async verifyEmailConfirm(body: VerifyEmailConfirmPrivateBody) {
    const jwtPayload = await this.jwtService.verifyAsync<VerifyEmailConfirmJwtPayload>(body.jwt).catch(() => {
      throw new BadRequestException({ code: 'USER_EMAIL_VERIFY_LINK_EXPIRED' });
    });

    switch (jwtPayload.purpose) {
      case 'verify-email':
        return await this.confirmVerifyEmail(jwtPayload);
      case 'verify-email-change-intent':
        return await this.confirmVerifyEmailChangeIntent(jwtPayload);
      default:
        throw new BadRequestException({ code: 'USER_EMAIL_VERIFY_LINK_EXPIRED' });
    }
  }

  private async confirmVerifyEmail(jwtPayload: VerifyEmailJwtPayload) {
    const user = await this.prisma.$.user.findFirst({
      where: { id: jwtPayload.id, email: jwtPayload.email },
      select: { id: true, email: true, emailVerified: true, username: true },
    });

    if (!user) {
      throw new BadRequestException({ code: 'USER_NOT_FOUND' });
    }
    if (user.emailVerified) {
      throw new BadRequestException({ code: 'USER_EMAIL_ALREADY_VERIFIED' });
    }

    const updatedUser = await this.prisma.$.user.update({
      select: UserUserResponse.prismaSelect(),
      data: { emailVerified: true },
      where: { id: user.id },
    });

    this.usersNotificationsService.sendSystemEmailConfirmedNotification(updatedUser);

    return updatedUser;
  }

  private async confirmVerifyEmailChangeIntent(jwtPayload: EmailChangeIntentJwtPayload) {
    const user = await this.prisma.$.user.findUnique({
      select: { id: true, email: true, emailVerified: true, username: true },
      where: { id: jwtPayload.id, roles: { has: UserRole.USER } },
    });

    if (!user) {
      throw new BadRequestException({ code: 'USER_NOT_FOUND' });
    }
    if (!user.email) {
      throw new BadRequestException({ code: 'USER_EMAIL_NOT_SET' });
    }
    if (!user.emailVerified) {
      throw new BadRequestException({ code: 'USER_EMAIL_NOT_VERIFIED' });
    }
    if (user.email.toLowerCase() !== jwtPayload.oldEmail.toLowerCase()) {
      throw new BadRequestException({ code: 'USER_EMAIL_VERIFY_LINK_EXPIRED' });
    }

    const newEmail = jwtPayload.newEmail.toLowerCase();

    const exists = await this.prisma.$.user.findFirst({
      select: { id: true },
      where: { id: { not: user.id }, email: { equals: newEmail, mode: 'insensitive' } },
    });

    if (exists) {
      throw new BadRequestException({ code: 'USER_EXISTS', message: 'Email already exists' });
    }

    return await this.prisma.$.$transaction(async (tx) => {
      const updatedUser = await tx.user.update({
        select: UserUserResponse.prismaSelect(),
        data: { email: newEmail, emailVerified: false },
        where: { id: user.id },
      });

      await this.usersNotificationsService.sendEmailChangedNotification(user, user.email!, tx);

      const jwt = await this.jwtService.signAsync({
        id: updatedUser.id,
        email: newEmail,
        purpose: 'verify-email',
      } satisfies VerifyEmailJwtPayload);

      await this.sendVerifyEmail({ email: newEmail, username: updatedUser.username, jwt, domain: undefined });

      return updatedUser;
    });
  }

  private async sendVerifyEmail(args: { email: string; username: string; jwt: string; domain?: string }) {
    const trustedDomain = (await this.config.isTrustedRequestOrigin(args.domain))
      ? args.domain!
      : this.config.get('APP_FE_ORIGIN');
    const url = new URL(`/onboarding/email-verified?jwt=${args.jwt}`, trustedDomain);

    return await this.sendgridService.sendEmail('VERIFY_EMAIL', {
      email: args.email,
      payload: { username: args.username, url: url.toString() },
    });
  }

  public async closeUserSessions(user: Express.User, req: Request, body: CloseUserSessionsBody): Promise<void> {
    const existingSessions = await this.prisma.$.userSession.findMany({
      select: { id: true, sessionId: true },
      where: { id: { in: body.sessionIds }, userId: user.id },
    });

    if (!existingSessions.length) {
      throw new BadRequestException({ code: 'USER_SESSION_NOT_FOUND' });
    }

    for (const session of existingSessions) {
      req.sessionStore.destroy(session.sessionId!);
    }

    await this.prisma.$.userSession.updateMany({
      where: { id: { in: existingSessions.map((session) => session.id) } },
      data: { isDeleted: true },
    });
  }
}
