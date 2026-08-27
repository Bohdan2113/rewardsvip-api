import { PrismaService, slugGenerate } from '@app/common';
import {
  Prisma,
  ProviderEnum,
  StoreStatus,
  UserReference,
  UserRole,
  WalletType,
} from '@app/common/prisma/.generated/client';
import { faker } from '@faker-js/faker';
import { Injectable } from '@nestjs/common';
import bcrypt from 'bcrypt';
import { isURL } from 'class-validator';
import crypto from 'crypto';
import _ from 'lodash';
import { FauxCreatorAdminBody } from 'src/creators/dto/requests/body/faux-creator.admin.body';
import { ImportCreatorsAdminBody } from 'src/creators/dto/requests/body/import-creators.admin.body';

@Injectable()
export class CreatorsFauxService {
  constructor(private readonly prisma: PrismaService) {}

  private createSocialConnections(creator: FauxCreatorAdminBody) {
    const relations = new Map<ProviderEnum, string | null | undefined>([
      [ProviderEnum.KICK, creator['kickUrl']],
      [ProviderEnum.TWITCH, creator['twitchUrl']],
    ]);

    return Array.from(relations.entries())
      .filter(([, url]) => typeof url === 'string')
      .map<Prisma.OAuthTokenCreateManyUserInput>(([provider, url]) => ({
        isFaux: true,
        provider: provider,
        accountId: crypto.randomUUID(),
        accessToken: crypto.randomUUID(),
        refreshToken: crypto.randomUUID(),
        accountSlug: isURL(String(url), { require_protocol: true, protocols: ['https'] })
          ? new URL(String(url)).pathname.split('/').filter(Boolean).pop()?.toLowerCase()
          : Prisma.skip,
      }));
  }

  private async createCasinoConnections(creator: FauxCreatorAdminBody) {
    const casinos = await this.prisma.$.casinoProvider.findMany({
      select: { id: true, default: true },
      where: { default: { in: creator.casinos } },
    });

    return casinos.map<Prisma.CasinoConnectionCreateManyUserInput>((provider) => ({
      isFaux: true,
      providerId: provider.id,
      apiToken: crypto.randomUUID(),
      refferalCode: crypto.randomUUID(),
    }));
  }

  private async createWalletConnections() {
    const stores = await this.prisma.$.store.findMany({
      select: { id: true, type: true },
      where: { type: { in: [WalletType.GENERAL, WalletType.USD] } },
    });

    return stores.map<Prisma.WalletCreateManyUserInput>((store) => ({
      type: store.type,
      storeId: store.id,
    }));
  }

  private async createCreatorsWhitelist() {
    const creators = await this.prisma.$.user.findMany({
      select: { username: true },
      where: { isFaux: false },
    });

    return creators.map<string>((creator) => creator.username);
  }

  public async importFauxCreators(body: ImportCreatorsAdminBody): Promise<void> {
    const [wallets, whitelist] = await Promise.all([this.createWalletConnections(), this.createCreatorsWhitelist()]);

    const users = body.creators
      .filter((creator) => !whitelist.includes(creator.username))
      .map(async (creator) => {
        const [casinos, socials] = await Promise.all([
          this.createCasinoConnections(creator),
          this.createSocialConnections(creator),
        ]);

        const password = faker.helpers.fromRegExp(/[A-Z][a-z][0-9][!@#$%^&*][A-Za-z0-9!@#$%^&*]{16}/);

        return await this.prisma.$.user.upsert({
          select: { id: true, isFaux: true },
          where: { username: creator.username },

          create: {
            isFaux: true,
            isApproved: true,
            username: creator.username,
            password: await bcrypt.hash(password, 10),
            passwordFaux: password,
            avatarUrl: creator.avatarUrl ?? Prisma.skip,
            reference: UserReference.CREATOR_DIRECT,
            roles: [UserRole.USER, UserRole.CREATOR],
            oauthTokens: { createMany: { data: socials } },
            casinoConnections: { createMany: { skipDuplicates: true, data: casinos } },
            wallets: { createMany: { skipDuplicates: true, data: wallets } },
            liveStreamSettings: { create: {} },
            store: {
              create: {
                type: WalletType.STREAMER,
                status: StoreStatus.ACTIVE,
                slug: slugGenerate({ name: creator.username, suffix: 6 }),
              },
            },
            settings: {
              create: {
                metadata: { create: {} },
                maintanceMode: false,

                siteSlug: slugGenerate({ name: creator.username }),
                siteTitle: creator.username,
                siteIconUrl: creator.avatarUrl ?? Prisma.skip,
                siteDescription: creator.description ?? Prisma.skip,

                kickUrl: creator.kickUrl ?? Prisma.skip,
                twitchUrl: creator.twitchUrl ?? Prisma.skip,
                twitterUrl: creator.twitterUrl ?? Prisma.skip,
                discordUrl: creator.discordUrl ?? Prisma.skip,
                instagramUrl: creator.instagramUrl ?? Prisma.skip,
              },
            },
          },
          update: {
            oauthTokens: { deleteMany: {}, createMany: { skipDuplicates: true, data: socials } },
            casinoConnections: { deleteMany: {}, createMany: { skipDuplicates: true, data: casinos } },
            settings: {
              update: {
                siteSlug: slugGenerate({ name: creator.username }),
                siteTitle: creator.username,
                siteIconUrl: creator.avatarUrl ?? Prisma.skip,
                siteDescription: creator.description ?? Prisma.skip,

                kickUrl: creator.kickUrl ?? Prisma.skip,
                twitchUrl: creator.twitchUrl ?? Prisma.skip,
                twitterUrl: creator.twitterUrl ?? Prisma.skip,
                discordUrl: creator.discordUrl ?? Prisma.skip,
                instagramUrl: creator.instagramUrl ?? Prisma.skip,
              },
            },
          },
        });
      });

    for (const batch of _.chunk(users, 100)) {
      await Promise.all(batch);
    }
  }
}
