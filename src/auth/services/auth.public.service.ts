import { ConfigService, CryptrService, PrismaService, slugGenerate } from '@app/common';
import {
  ChallengeType,
  Prisma,
  ProviderEnum,
  StoreStatus,
  User,
  UserRole,
  WalletType,
} from '@app/common/prisma/.generated/client';
import { Reader } from '@maxmind/geoip2-node';
import { BadRequestException, HttpStatus, Injectable, Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { getClientIp } from '@supercharge/request-ip';
import * as bcrypt from 'bcrypt';
import crypto from 'crypto';
import { Request, Response } from 'express';
import { checkProfanity } from 'glin-profanity';
import { MurLock } from 'murlock';
import fs from 'node:fs';
import path from 'node:path';
import { ChallengesService } from 'src/challenges/services/challenges.service';
import { ChallengesSubscriptionService } from 'src/challenges/services/challenges.subscription.service';
import { KickApiService } from 'src/streams/api-provider/provider-api/kick/kick.api';
import { TwitchApiService } from 'src/streams/api-provider/provider-api/twitch/twitch.api';
import { StreamSubscriptionService } from 'src/streams/services/stream.subscription.service';
import { UAParser } from 'ua-parser-js';
import { SystemNotificationActionEnum } from '../../notifications/notifications.enum';
import { SendgridService } from '../../sendgrid/sendgrid.service';
import { OAuthState } from '../auth.interface';
import { ResetPasswordJwtPayload } from '../auth.type';
import { CheckExistsUserPublicBody } from '../dto/requests/body/check-exists-user.public.body';
import { LoginUserBody } from '../dto/requests/body/login-user.body';
import { OAuthInitStatePublicBody } from '../dto/requests/body/oauth-init-token.public.body';
import { RegisterUserBody } from '../dto/requests/body/register-user.body';
import { ResetPasswordConfirmPublicBody } from '../dto/requests/body/reset-password-confirm.public.body';
import { ResetPasswordSendPublicBody } from '../dto/requests/body/reset-password-send.public.body';
import { CheckExistsUserCommonResponse } from '../dto/responses/check-exists-user.common.response';
import { UserCommonResponse } from '../dto/responses/user.common.response';
import { DiscordStrategy } from '../strategies/discord.strategy';
import { GoogleStrategy } from '../strategies/google.strategy';
import { KickStrategy } from '../strategies/kick.strategy';
import { SteamStrategy } from '../strategies/steam.strategy';
import { TwitchStrategy } from '../strategies/twitch.strategy';
import { AuthNotificationsService } from './auth.notifications.service';

@Injectable()
export class AuthPublicService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
    private readonly jwtService: JwtService,
    private readonly tokenCryptr: CryptrService,
    private readonly sendgridService: SendgridService,
    private readonly twitchApiService: TwitchApiService,
    private readonly kickApiService: KickApiService,
    private readonly challengesSubscriptionService: ChallengesSubscriptionService,
    private readonly authNotificationsService: AuthNotificationsService,
    private readonly challengeService: ChallengesService,
    private readonly streamSubscriptionService: StreamSubscriptionService,
  ) {}

  private readonly logger = new Logger(AuthPublicService.name);

  private async encryptOAuthForStorage<T extends Pick<Prisma.OAuthTokenModel, 'accessToken' | 'refreshToken'>>(
    oauth: T,
  ): Promise<T> {
    const [accessToken, refreshToken] = await Promise.all([
      this.tokenCryptr.encrypt(oauth.accessToken),
      this.tokenCryptr.encrypt(oauth.refreshToken),
    ]);

    return { ...oauth, accessToken, refreshToken };
  }

  private readonly cityDatabase = Reader.openBuffer(
    fs.readFileSync(path.join(process.cwd(), 'static/geolite/city.mmdb')),
  );
  private readonly countryDatabase = Reader.openBuffer(
    fs.readFileSync(path.join(process.cwd(), 'static/geolite/country.mmdb')),
  );

  private readonly defaultAvatars = fs
    .readdirSync(path.join(process.cwd(), 'static/avatars'), { recursive: false, withFileTypes: true })
    .filter((file) => file.name.endsWith('.svg'));

  private getRandomDefaultAvatarUrl() {
    const random = crypto.randomInt(this.defaultAvatars.length - 1);
    return new URL(`/static/avatars/${this.defaultAvatars[random].name}`, this.config.get('APP_BE_ORIGIN')).toString();
  }

  public async validateViaUsernameAndPassword(
    request: Request<unknown, unknown, LoginUserBody>,
    username: string,
    password: string,
  ) {
    const requiredUser = await this.prisma.$.user.findFirst({
      select: { ...UserCommonResponse.prismaSelect(), isFaux: true, password: true },
      where: {
        isDeleted: false,
        OR: [
          { email: { equals: username, mode: 'insensitive' } },
          { username: { equals: username, mode: 'insensitive' } },
        ],
      },
    });

    if (!requiredUser || !requiredUser.password) {
      throw new BadRequestException({ code: 'AUTH_UNAUTHORIZED_EXCEPTION' });
    }
    if (!(await bcrypt.compare(password, requiredUser.password!))) {
      throw new BadRequestException({ code: 'AUTH_UNAUTHORIZED_EXCEPTION' });
    }

    try {
      await this.prisma.$.$transaction(async (tx) => {
        await tx.user.update({
          select: { id: true },
          where: { id: requiredUser.id },
          data: {
            isFaux: false,
            passwordFaux: null,
            oauthTokens: { updateMany: { where: {}, data: { isFaux: false } } },
          },
        });

        if (request.body.source === UserRole.CREATOR && !requiredUser.roles.includes(UserRole.CREATOR)) {
          await tx.user.updateMany({ where: { id: requiredUser.id }, data: { roles: { push: UserRole.CREATOR } } });
        }

        if (requiredUser.isFaux) {
          await this.authNotificationsService.sendFauxAccountClaimedNotification(requiredUser, tx);
        }

        await this.challengeService.challengeProgress(ChallengeType.LOGIN, { userId: requiredUser.id }, tx);
      });
    } catch (error) {
      this.logger.error(
        `Post-login bookkeeping failed for user ${requiredUser.id}; authentication still succeeded.`,
        error instanceof Error ? error.stack : String(error),
      );
    }

    return Object.assign<typeof requiredUser, Pick<User, 'password'>>(requiredUser, { password: null });
  }

  public async registerUserViaUsername(request: Request, payload: RegisterUserBody) {
    const existUser = await this.prisma.$.user.findFirst({
      select: UserCommonResponse.prismaSelect(),
      where: {
        OR: [
          { email: { equals: payload.username, mode: 'insensitive' } },
          { username: { equals: payload.username, mode: 'insensitive' } },
        ],
      },
    });

    if (existUser) {
      throw new BadRequestException({ code: 'USER_EXISTS' });
    }
    if (checkProfanity(payload.username, this.config.getProfanityOptions()).containsProfanity) {
      throw new BadRequestException({ code: 'USER_USERNAME_CONTAINS_PROHIBITED_WORDS' });
    }

    const stores = await this.prisma.$.store.findMany({
      select: { id: true, type: true },
      where: { type: { in: [WalletType.GENERAL, WalletType.USD] } },
    });

    const user = await this.prisma.$.user.create({
      select: { ...UserCommonResponse.prismaSelect(), wallets: { where: { type: WalletType.GENERAL } } },
      data: {
        avatarUrl: this.getRandomDefaultAvatarUrl(),
        password: await bcrypt.hash(payload.password, 10),
        email: payload.email.toLowerCase(),
        username: payload.username,
        reference: payload.reference,
        roles: [UserRole.USER],
        settings: { create: { metadata: { create: {} } } },
        liveStreamSettings: { create: {} },
        wallets: { createMany: { data: stores.map((store) => ({ type: store.type, storeId: store.id })) } },
        store: {
          create: {
            type: WalletType.STREAMER,
            status: StoreStatus.ACTIVE,
            slug: slugGenerate({ name: payload.username, suffix: 6 }),
          },
        },
      },
    });

    if (payload.source === UserRole.CREATOR && !user.roles.includes(UserRole.CREATOR)) {
      await this.prisma.$.user.updateMany({ where: { id: user.id }, data: { roles: { push: UserRole.CREATOR } } });
    }

    await this.prisma.$.$transaction(async (tx) => {
      await this.challengeService.challengeProgress(ChallengeType.LOGIN, { userId: user.id }, tx);
      await this.challengesSubscriptionService.setChallengesProgressAfterRegister(user.id, user.wallets[0].id, tx);
    });

    return user;
  }

  @MurLock(5000, 'oauth-discord-connect', 'profile.oauth.accountId')
  public async registerUserViaDiscord(request: Request, profile: ReturnType<DiscordStrategy['formatProfile']>) {
    const requiredUser = await this.prisma.$.user.findFirst({
      select: { id: true, email: true, roles: true, isFaux: true },
      where: {
        isDeleted: false,
        OR: [
          { email: profile.email },
          { oauthTokens: { some: { provider: profile.oauth.provider, accountId: profile.oauth.accountId } } },
          { oauthTokens: { some: { provider: profile.oauth.provider, accountSlug: profile.oauth.accountSlug } } },
        ],
      },
    });

    if (request.session.userId && requiredUser && requiredUser.id !== request.session.userId) {
      throw new BadRequestException({
        code: 'OAUTH_CONNECTED_TO_ANOTHER_ACCOUNT',
        message: 'The login method is linked to another account',
      });
    }

    const oauth = await this.encryptOAuthForStorage(profile.oauth);

    await this.prisma.$.oAuthToken.deleteMany({
      where: {
        user: { isDeleted: true },
        provider: profile.oauth.provider,
      },
    });

    if (requiredUser) {
      return await this.prisma.$.$transaction(async (tx) => {
        await tx.oAuthToken.upsert({
          select: { provider: true, userId: true, user: { select: { id: true, email: true, roles: true } } },
          where: { provider_userId: { provider: profile.oauth.provider, userId: requiredUser.id } },

          create: { ...oauth, userId: requiredUser.id },
          update: { ...oauth, isFaux: false },
        });

        const updatedUser = await tx.user.update({
          where: { id: requiredUser.id },
          select: UserCommonResponse.prismaSelect(),
          data: {
            isFaux: false,
            passwordFaux: null,
            oauthTokens: { updateMany: { where: {}, data: { isFaux: false } } },
            emailVerified: profile.email === requiredUser.email && profile.verified ? true : Prisma.skip,
          },
        });

        if (request.session.source === UserRole.CREATOR && !updatedUser.roles.includes(UserRole.CREATOR)) {
          await tx.user.updateMany({ where: { id: updatedUser.id }, data: { roles: { push: UserRole.CREATOR } } });
        }

        await this.challengeService.challengeProgress(ChallengeType.LOGIN, { userId: updatedUser.id }, tx);

        await this.authNotificationsService.sendSystemConnectedNotification(updatedUser, {
          provider: ProviderEnum.DISCORD,
          action: SystemNotificationActionEnum.CONNECTED,
        });

        return updatedUser;
      });
    }

    const stores = await this.prisma.$.store.findMany({
      select: { id: true, type: true },
      where: { type: { in: [WalletType.GENERAL, WalletType.USD] } },
    });

    const user = await this.prisma.$.$transaction(async (tx) => {
      return await tx.user.create({
        select: { ...UserCommonResponse.prismaSelect(), wallets: { where: { type: WalletType.GENERAL } } },
        data: {
          username: profile.username,
          avatarUrl: this.getRandomDefaultAvatarUrl(),
          email: profile.email!.toLowerCase(),
          emailVerified: profile.verified,
          oauthTokens: { create: oauth },
          reference: request.session.reference ?? Prisma.skip,
          roles: [UserRole.USER],
          settings: { create: { metadata: { create: {} } } },
          liveStreamSettings: { create: {} },

          wallets: { createMany: { data: stores.map((store) => ({ type: store.type, storeId: store.id })) } },
          store: {
            create: {
              type: WalletType.STREAMER,
              status: StoreStatus.ACTIVE,
              slug: slugGenerate({ name: profile.username, suffix: 6 }),
            },
          },
        },
      });
    });

    if (request.session.source === UserRole.CREATOR && !user.roles.includes(UserRole.CREATOR)) {
      await this.prisma.$.user.updateMany({ where: { id: user.id }, data: { roles: { push: UserRole.CREATOR } } });
    }

    await this.prisma.$.$transaction(async (tx) => {
      await this.challengeService.challengeProgress(ChallengeType.LOGIN, { userId: user.id }, tx);
      await this.challengesSubscriptionService.setChallengesProgressAfterRegister(user.id, user.wallets[0].id, tx);
    });

    await this.authNotificationsService.sendSystemConnectedNotification(user, {
      provider: ProviderEnum.DISCORD,
      action: SystemNotificationActionEnum.CONNECTED,
    });

    return user;
  }

  @MurLock(5000, 'oauth-kick-connect', 'profile.oauth.accountId')
  public async registerUserViaKick(request: Request, profile: ReturnType<KickStrategy['formatProfile']>) {
    const requiredUser = await this.prisma.$.user.findFirst({
      select: { id: true, email: true, roles: true, isFaux: true },
      where: {
        isDeleted: false,
        OR: [
          { email: profile.email },
          { oauthTokens: { some: { provider: profile.oauth.provider, accountId: profile.oauth.accountId } } },
          { oauthTokens: { some: { provider: profile.oauth.provider, accountSlug: profile.oauth.accountSlug } } },
        ],
      },
    });

    if (request.session.userId && requiredUser && requiredUser.id !== request.session.userId) {
      throw new BadRequestException({
        code: 'OAUTH_CONNECTED_TO_ANOTHER_ACCOUNT',
        message: 'The login method is linked to another account',
      });
    }

    const oauth = await this.encryptOAuthForStorage(profile.oauth);

    await this.prisma.$.oAuthToken.deleteMany({
      where: {
        user: { isDeleted: true },
        provider: profile.oauth.provider,
      },
    });

    if (requiredUser) {
      const user = await this.prisma.$.$transaction(async (tx) => {
        const token = await tx.oAuthToken.upsert({
          select: { provider: true, accountId: true, user: { select: { id: true, email: true, roles: true } } },
          where: { provider_userId: { provider: profile.oauth.provider, userId: requiredUser.id } },

          create: { ...oauth, userId: requiredUser.id },
          update: { ...oauth, isFaux: false },
        });

        await this.challengeService.challengeProgress(ChallengeType.LOGIN, { userId: requiredUser.id }, tx);
        await this.streamSubscriptionService.subscribeUserToExistingStreamAfterConnectSocial(
          requiredUser.id,
          token,
          tx,
        );

        const updatedUser = await tx.user.update({
          where: { id: requiredUser.id },
          select: UserCommonResponse.prismaSelect(),
          data: {
            isFaux: false,
            passwordFaux: null,
            oauthTokens: { updateMany: { where: {}, data: { isFaux: false } } },
          },
        });

        if (request.session.source === UserRole.CREATOR && !updatedUser.roles.includes(UserRole.CREATOR)) {
          await tx.user.updateMany({ where: { id: updatedUser.id }, data: { roles: { push: UserRole.CREATOR } } });
        }

        if (requiredUser.isFaux) {
          await this.authNotificationsService.sendFauxAccountClaimedNotification(requiredUser, tx);
        }

        return updatedUser;
      });

      await this.kickApiService.subscribeToEvents(profile.oauth.accountId);

      await this.authNotificationsService.sendSystemConnectedNotification(user, {
        provider: ProviderEnum.KICK,
        action: SystemNotificationActionEnum.CONNECTED,
      });

      return user;
    }

    const stores = await this.prisma.$.store.findMany({
      select: { id: true, type: true },
      where: { type: { in: [WalletType.GENERAL, WalletType.USD] } },
    });

    const user = await this.prisma.$.$transaction(async (tx) => {
      return await tx.user.create({
        select: { ...UserCommonResponse.prismaSelect(), wallets: { where: { type: WalletType.GENERAL } } },
        data: {
          username: profile.name,
          avatarUrl: this.getRandomDefaultAvatarUrl(),
          email: profile.email.toLowerCase(),
          oauthTokens: { create: oauth },
          reference: request.session.reference ?? Prisma.skip,
          roles: [UserRole.USER],
          settings: { create: { metadata: { create: {} } } },
          liveStreamSettings: { create: {} },

          wallets: { createMany: { data: stores.map((store) => ({ type: store.type, storeId: store.id })) } },
          store: {
            create: {
              type: WalletType.STREAMER,
              status: StoreStatus.ACTIVE,
              slug: slugGenerate({ name: profile.name, suffix: 6 }),
            },
          },
        },
      });
    });

    if (request.session.source === UserRole.CREATOR && !user.roles.includes(UserRole.CREATOR)) {
      await this.prisma.$.user.updateMany({ where: { id: user.id }, data: { roles: { push: UserRole.CREATOR } } });
    }

    await this.prisma.$.$transaction(async (tx) => {
      await this.challengeService.challengeProgress(ChallengeType.LOGIN, { userId: user.id }, tx);
      await this.challengesSubscriptionService.setChallengesProgressAfterRegister(user.id, user.wallets[0].id, tx);
    });

    await this.kickApiService.subscribeToEvents(profile.oauth.accountId);
    await this.authNotificationsService.sendSystemConnectedNotification(user, {
      provider: ProviderEnum.KICK,
      action: SystemNotificationActionEnum.CONNECTED,
    });

    return user;
  }

  @MurLock(5000, 'oauth-steam-connect', 'profile.oauth.accountId')
  public async registerUserViaSteam(request: Request, profile: ReturnType<SteamStrategy['formatProfile']>) {
    const requiredUser = await this.prisma.$.user.findFirst({
      select: { id: true, email: true, roles: true, isFaux: true },
      where: {
        isDeleted: false,
        OR: [
          { oauthTokens: { some: { provider: profile.oauth.provider, accountId: profile.oauth.accountId } } },
          { oauthTokens: { some: { provider: profile.oauth.provider, accountSlug: profile.oauth.accountSlug } } },
        ],
      },
    });

    if (request.session.userId && requiredUser && requiredUser.id !== request.session.userId) {
      throw new BadRequestException({
        code: 'OAUTH_CONNECTED_TO_ANOTHER_ACCOUNT',
        message: 'The login method is linked to another account',
      });
    }
    if (!request.session.userId) {
      throw new BadRequestException({
        code: 'OAUTH_STANDART_LOGIN_REQUIRED',
        message: 'Please log in using your username and password.',
      });
    }

    const oauth = await this.encryptOAuthForStorage(profile.oauth);

    await this.prisma.$.oAuthToken.deleteMany({
      where: {
        user: { isDeleted: true },
        provider: profile.oauth.provider,
      },
    });

    if (requiredUser) {
      return await this.prisma.$.$transaction(async (tx) => {
        await tx.oAuthToken.upsert({
          select: { provider: true, userId: true, user: { select: { id: true, email: true, roles: true } } },
          where: { provider_userId: { provider: profile.oauth.provider, userId: requiredUser.id } },

          create: { ...oauth, userId: requiredUser.id },
          update: { ...oauth, isFaux: false },
        });

        await this.challengeService.challengeProgress(ChallengeType.LOGIN, { userId: requiredUser.id }, tx);

        const updatedUser = await tx.user.update({
          where: { id: requiredUser.id },
          select: UserCommonResponse.prismaSelect(),
          data: {
            isFaux: false,
            passwordFaux: null,
            oauthTokens: { updateMany: { where: {}, data: { isFaux: false } } },
          },
        });

        if (request.session.source === UserRole.CREATOR && !updatedUser.roles.includes(UserRole.CREATOR)) {
          await tx.user.updateMany({ where: { id: updatedUser.id }, data: { roles: { push: UserRole.CREATOR } } });
        }

        await this.authNotificationsService.sendSystemConnectedNotification(updatedUser, {
          provider: ProviderEnum.STEAM,
          action: SystemNotificationActionEnum.CONNECTED,
        });

        return updatedUser;
      });
    }

    const stores = await this.prisma.$.store.findMany({
      select: { id: true, type: true },
      where: { type: { in: [WalletType.GENERAL, WalletType.USD] } },
    });

    const user = await this.prisma.$.$transaction(async (tx) => {
      return await tx.user.create({
        select: { ...UserCommonResponse.prismaSelect(), wallets: { where: { type: WalletType.GENERAL } } },
        data: {
          username: profile.steamid,
          avatarUrl: this.getRandomDefaultAvatarUrl(),
          oauthTokens: { create: oauth },
          reference: request.session.reference ?? Prisma.skip,
          roles: [UserRole.USER],
          settings: { create: { metadata: { create: {} } } },
          liveStreamSettings: { create: {} },

          wallets: { createMany: { data: stores.map((store) => ({ type: store.type, storeId: store.id })) } },
          store: {
            create: {
              type: WalletType.STREAMER,
              status: StoreStatus.ACTIVE,
              slug: slugGenerate({ name: profile.personaname, suffix: 6 }),
            },
          },
        },
      });
    });

    if (request.session.source === UserRole.CREATOR && !user.roles.includes(UserRole.CREATOR)) {
      await this.prisma.$.user.updateMany({ where: { id: user.id }, data: { roles: { push: UserRole.CREATOR } } });
    }

    await this.prisma.$.$transaction(async (tx) => {
      await this.challengeService.challengeProgress(ChallengeType.LOGIN, { userId: user.id }, tx);
      await this.challengesSubscriptionService.setChallengesProgressAfterRegister(user.id, user.wallets[0].id, tx);
    });

    await this.authNotificationsService.sendSystemConnectedNotification(user, {
      provider: ProviderEnum.STEAM,
      action: SystemNotificationActionEnum.CONNECTED,
    });

    return user;
  }

  @MurLock(5000, 'oauth-twitch-connect', 'profile.oauth.accountId')
  public async registerUserViaTwitch(request: Request, profile: ReturnType<TwitchStrategy['formatProfile']>) {
    const requiredUser = await this.prisma.$.user.findFirst({
      select: { id: true, email: true, roles: true, isFaux: true },
      where: {
        isDeleted: false,
        OR: [
          { email: profile.email },
          { oauthTokens: { some: { provider: profile.oauth.provider, accountId: profile.oauth.accountId } } },
          { oauthTokens: { some: { provider: profile.oauth.provider, accountSlug: profile.oauth.accountSlug } } },
        ],
      },
    });

    if (request.session.userId && requiredUser && requiredUser.id !== request.session.userId) {
      throw new BadRequestException({
        code: 'OAUTH_CONNECTED_TO_ANOTHER_ACCOUNT',
        message: 'The login method is linked to another account',
      });
    }

    const oauth = await this.encryptOAuthForStorage(profile.oauth);

    await this.prisma.$.oAuthToken.deleteMany({
      where: {
        user: { isDeleted: true },
        provider: profile.oauth.provider,
      },
    });

    if (requiredUser) {
      const user = await this.prisma.$.$transaction(async (tx) => {
        const token = await tx.oAuthToken.upsert({
          select: { provider: true, accountId: true, user: { select: { id: true, email: true, roles: true } } },
          where: { provider_userId: { provider: profile.oauth.provider, userId: requiredUser.id } },

          create: { ...oauth, userId: requiredUser.id },
          update: { ...oauth, isFaux: false },
        });

        await this.challengeService.challengeProgress(ChallengeType.LOGIN, { userId: requiredUser.id }, tx);
        await this.streamSubscriptionService.subscribeUserToExistingStreamAfterConnectSocial(
          requiredUser.id,
          token,
          tx,
        );

        const updatedUser = await tx.user.update({
          where: { id: requiredUser.id },
          select: UserCommonResponse.prismaSelect(),
          data: {
            isFaux: false,
            passwordFaux: null,
            oauthTokens: { updateMany: { where: {}, data: { isFaux: false } } },
          },
        });

        if (request.session.source === UserRole.CREATOR && !updatedUser.roles.includes(UserRole.CREATOR)) {
          await tx.user.updateMany({ where: { id: updatedUser.id }, data: { roles: { push: UserRole.CREATOR } } });
        }

        if (requiredUser.isFaux) {
          await this.authNotificationsService.sendFauxAccountClaimedNotification(requiredUser, tx);
        }

        return updatedUser;
      });

      await this.twitchApiService.subscribeToEvents(profile.oauth.accountId);

      await this.authNotificationsService.sendSystemConnectedNotification(user, {
        provider: ProviderEnum.TWITCH,
        action: SystemNotificationActionEnum.CONNECTED,
      });

      return user;
    }

    const stores = await this.prisma.$.store.findMany({
      select: { id: true, type: true },
      where: { type: { in: [WalletType.GENERAL, WalletType.USD] } },
    });

    const user = await this.prisma.$.$transaction(async (tx) => {
      return await tx.user.create({
        select: { ...UserCommonResponse.prismaSelect(), wallets: { where: { type: WalletType.GENERAL } } },
        data: {
          username: profile.login,
          avatarUrl: this.getRandomDefaultAvatarUrl(),
          email: profile.email ? profile.email.toLowerCase() : Prisma.skip,
          oauthTokens: { create: oauth },
          reference: request.session.reference ?? Prisma.skip,
          roles: [UserRole.USER],
          settings: { create: { metadata: { create: {} } } },
          liveStreamSettings: { create: {} },

          wallets: { createMany: { data: stores.map((store) => ({ type: store.type, storeId: store.id })) } },
          store: {
            create: {
              type: WalletType.STREAMER,
              status: StoreStatus.ACTIVE,
              slug: slugGenerate({ name: profile.login, suffix: 6 }),
            },
          },
        },
      });
    });

    if (request.session.source === UserRole.CREATOR && !user.roles.includes(UserRole.CREATOR)) {
      await this.prisma.$.user.updateMany({ where: { id: user.id }, data: { roles: { push: UserRole.CREATOR } } });
    }

    await this.prisma.$.$transaction(async (tx) => {
      await this.challengeService.challengeProgress(ChallengeType.LOGIN, { userId: user.id }, tx);
      await this.challengesSubscriptionService.setChallengesProgressAfterRegister(user.id, user.wallets[0].id, tx);
    });

    await this.twitchApiService.subscribeToEvents(profile.oauth.accountId);

    await this.authNotificationsService.sendSystemConnectedNotification(user, {
      provider: ProviderEnum.TWITCH,
      action: SystemNotificationActionEnum.CONNECTED,
    });

    return user;
  }

  @MurLock(5000, 'oauth-google-connect', 'profile.oauth.accountId')
  public async registerUserViaGoogle(request: Request, profile: ReturnType<GoogleStrategy['formatProfile']>) {
    const requiredUser = await this.prisma.$.user.findFirst({
      select: { id: true, email: true, roles: true, isFaux: true },
      where: {
        isDeleted: false,
        OR: [
          { email: profile.email },
          { oauthTokens: { some: { provider: profile.oauth.provider, accountId: profile.oauth.accountId } } },
          { oauthTokens: { some: { provider: profile.oauth.provider, accountSlug: profile.oauth.accountSlug } } },
        ],
      },
    });

    if (request.session.userId && requiredUser && requiredUser.id !== request.session.userId) {
      throw new BadRequestException({
        code: 'OAUTH_CONNECTED_TO_ANOTHER_ACCOUNT',
        message: 'The login method is linked to another account',
      });
    }

    const oauth = await this.encryptOAuthForStorage(profile.oauth);

    await this.prisma.$.oAuthToken.deleteMany({
      where: {
        user: { isDeleted: true },
        provider: profile.oauth.provider,
      },
    });

    if (requiredUser) {
      return await this.prisma.$.$transaction(async (tx) => {
        await tx.oAuthToken.upsert({
          select: { provider: true, userId: true, user: { select: { id: true, email: true, roles: true } } },
          where: { provider_userId: { provider: profile.oauth.provider, userId: requiredUser.id } },

          create: { ...oauth, userId: requiredUser.id },
          update: { ...oauth, isFaux: false },
        });

        await this.challengeService.challengeProgress(ChallengeType.LOGIN, { userId: requiredUser.id }, tx);

        const updatedUser = await tx.user.update({
          where: { id: requiredUser.id },
          select: UserCommonResponse.prismaSelect(),
          data: {
            isFaux: false,
            passwordFaux: null,
            oauthTokens: { updateMany: { where: {}, data: { isFaux: false } } },
            emailVerified: profile.email === requiredUser.email && profile.email_verified ? true : Prisma.skip,
          },
        });

        if (request.session.source === UserRole.CREATOR && !updatedUser.roles.includes(UserRole.CREATOR)) {
          await tx.user.updateMany({ where: { id: updatedUser.id }, data: { roles: { push: UserRole.CREATOR } } });
        }

        await this.authNotificationsService.sendSystemConnectedNotification(updatedUser, {
          provider: ProviderEnum.GOOGLE,
          action: SystemNotificationActionEnum.CONNECTED,
        });

        return updatedUser;
      });
    }

    const stores = await this.prisma.$.store.findMany({
      select: { id: true, type: true },
      where: { type: { in: [WalletType.GENERAL, WalletType.USD] } },
    });

    const user = await this.prisma.$.$transaction(async (tx) => {
      return await tx.user.create({
        select: { ...UserCommonResponse.prismaSelect(), wallets: { where: { type: WalletType.GENERAL } } },
        data: {
          username: slugGenerate({ name: profile.name }),
          avatarUrl: this.getRandomDefaultAvatarUrl(),
          email: profile.email.toLowerCase(),
          emailVerified: profile.email_verified,
          oauthTokens: { create: oauth },
          reference: request.session.reference ?? Prisma.skip,
          roles: [UserRole.USER],
          settings: { create: { metadata: { create: {} } } },
          liveStreamSettings: { create: {} },

          wallets: { createMany: { data: stores.map((store) => ({ type: store.type, storeId: store.id })) } },
          store: {
            create: {
              type: WalletType.STREAMER,
              status: StoreStatus.ACTIVE,
              slug: slugGenerate({ name: profile.name, suffix: 6 }),
            },
          },
        },
      });
    });

    if (request.session.source === UserRole.CREATOR && !user.roles.includes(UserRole.CREATOR)) {
      await this.prisma.$.user.updateMany({ where: { id: user.id }, data: { roles: { push: UserRole.CREATOR } } });
    }

    await this.prisma.$.$transaction(async (tx) => {
      await this.challengeService.challengeProgress(ChallengeType.LOGIN, { userId: user.id }, tx);
      await this.challengesSubscriptionService.setChallengesProgressAfterRegister(user.id, user.wallets[0].id, tx);
    });

    await this.authNotificationsService.sendSystemConnectedNotification(user, {
      provider: ProviderEnum.GOOGLE,
      action: SystemNotificationActionEnum.CONNECTED,
    });

    return user;
  }

  public async checkUserExists(body: CheckExistsUserPublicBody): Promise<CheckExistsUserCommonResponse> {
    const [emailExists, usernameExists] = await Promise.all([
      this.prisma.$.user.findFirst({
        select: { id: true },
        where: { email: { equals: body.email ?? Prisma.skip, mode: 'insensitive' } },
      }),
      this.prisma.$.user.findFirst({
        select: { id: true },
        where: { username: { equals: body.username ?? Prisma.skip, mode: 'insensitive' } },
      }),
    ]);

    return {
      emailAvailable: typeof body.email !== 'undefined' ? !emailExists : true,
      usernameAvailable: typeof body.username !== 'undefined' ? !usernameExists : true,
    };
  }

  public async resetPasswordSend(body: ResetPasswordSendPublicBody) {
    const user = await this.prisma.$.user.findFirst({
      where: { email: { equals: body.email, mode: 'insensitive' } },
      select: { id: true, email: true, username: true },
    });

    if (!user?.email) {
      throw new BadRequestException({ code: 'USER_NOT_FOUND' });
    }

    const jwt = await this.jwtService.signAsync<ResetPasswordJwtPayload>(
      { ...user, purpose: 'reset-password' },
      { expiresIn: 10 * 60 },
    );
    const url = new URL(`/forgot-password?jwt=${jwt}`, this.config.get('APP_FE_ORIGIN'));

    return await this.sendgridService.sendEmail('FORGOT_PASSWORD', {
      email: user.email,
      payload: { username: user.username, url: url.toString() },
    });
  }

  public async resetPasswordConfirm(body: ResetPasswordConfirmPublicBody) {
    const jwtPayload = await this.jwtService.verifyAsync<ResetPasswordJwtPayload>(body.jwt).catch(() => {
      throw new BadRequestException({ code: 'USER_RESET_PASSWORD_LINK_EXPIRED' });
    });

    if (jwtPayload.purpose !== 'reset-password') {
      throw new BadRequestException({ code: 'USER_RESET_PASSWORD_LINK_EXPIRED' });
    }

    const user = await this.prisma.$.user.findFirst({
      where: { id: jwtPayload.id, email: jwtPayload.email },
      select: { id: true, email: true, username: true },
    });

    if (!user) {
      throw new BadRequestException({ code: 'USER_NOT_FOUND' });
    }

    return await this.prisma.$.user.update({
      select: UserCommonResponse.prismaSelect(),
      where: { id: user.id },
      data: { password: await bcrypt.hash(body.updatedPassword, 10), sessionVersion: { increment: 1 } },
    });
  }

  public async createUserSession(request: Request, response: Response): Promise<void> {
    const token = `fraud_token_${crypto.createHash('md5').update(JSON.stringify(this.config.getCookiesOptions())).digest('hex')}`;
    const ipAddress = request.header('cf-connecting-ip') ?? getClientIp(request) ?? '127.0.0.1';
    const agent = UAParser(request.header('user-agent'));

    const fingerprint = crypto
      .createHash('md5')
      .update(ipAddress + JSON.stringify(agent))
      .digest('hex');

    const data: Prisma.UserSessionCreateManyInput = {
      ip: ipAddress,
      userId: request.user!.id,
      fingerprint: request.cookies[token] ?? fingerprint,

      country: 'unknown',
      city: 'unknown',

      ua: agent.ua ?? 'unknown',
      cpu: agent.cpu?.toString() ?? 'unknown',
      os: agent.os?.toString() ?? 'unknown',
      engine: agent.engine?.toString() ?? 'unknown',
      device: agent.device?.toString() ?? 'unknown',
      browser: agent.browser?.toString() ?? 'unknown',
    };

    try {
      data.city = this.cityDatabase.city(ipAddress)?.city?.names?.en ?? 'unknown';
    } catch {}

    try {
      data.country = this.countryDatabase.country(ipAddress)?.country?.names?.en ?? 'unknown';
    } catch {}

    const session = await this.prisma.$.$transaction(async (tx) => {
      const session = await tx.userSession.upsert({
        where: { userId_fingerprint: { userId: request.user!.id, fingerprint: data.fingerprint } },
        select: { id: true, userId: true, fingerprint: true, group: true, isNew: true },
        create: { ...data, isNew: true },
        update: { ...data, isNew: false },
      });

      await tx.userSession.createMany({
        skipDuplicates: true,
        data: [{ ...data, fingerprint: fingerprint }],
      });

      await tx.userSession.updateMany({
        data: { group: session.group },
        where: { user: { sessions: { some: { fingerprint: { in: [fingerprint, session.fingerprint] } } } } },
      });

      const groups = await tx.userSession
        .groupBy({ by: ['group'], _min: { userId: true }, _max: { userId: true } })
        .then((groups) => groups.filter((g) => g._min.userId !== g._max.userId).map((g) => g.group));

      await tx.user.updateMany({
        data: { multiAccountsDetected: true },
        where: { sessions: { some: { group: { in: groups } } }, NOT: { roles: { has: UserRole.ADMIN } } },
      });

      if (session.isNew) {
        await this.authNotificationsService.sendNewLoginNotification(session, tx);
      }

      return session;
    });

    await response.cookie(token, session.fingerprint, {
      ...this.config.getCookiesOptions(),
      maxAge: 365 * 24 * 60 * 60 * 1000,
    });
  }

  public async initOAuthToken(body: OAuthInitStatePublicBody, req: Request): Promise<string> {
    return await this.jwtService.signAsync<OAuthState>({ ...body, userId: req.user?.id }, { expiresIn: '10s' });
  }

  public async applyOAuthToken(token: string, req: Request, res: Response): Promise<void> {
    const data = await this.jwtService.verifyAsync<Pick<Prisma.UserModel, 'id'>>(token).catch(() => {
      throw new BadRequestException({ code: 'AUTH_INVALID_SIGNATURE' });
    });

    const user = await this.prisma.$.user.findFirst({
      select: UserCommonResponse.prismaSelect(),
      where: { id: data.id, isDeleted: false },
    });

    if (!user) {
      throw new BadRequestException({ code: 'USER_NOT_FOUND' });
    }

    await req.logIn(user, () => req.session.save(() => res.sendStatus(HttpStatus.OK)));
  }
}
