import { forwardRef, Inject, Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { isURL } from 'class-validator';
import { checkProfanity } from 'glin-profanity';
import linkifyit from 'linkify-it';
import { ConfigService } from '../config/config.service';
import { Prisma, PrismaClient } from './.generated/client';
import { LogOptions } from './.generated/internal/class';
import { PrismaClientOptions } from './.generated/internal/prismaNamespace';

const WATCH_LEVELS_CACHE: Pick<Prisma.LiveStreamLevelModel, 'level' | 'points'>[] = [];

@Injectable()
export class PrismaService
  extends PrismaClient<PrismaClientOptions, LogOptions<PrismaClientOptions>>
  implements OnModuleInit, OnModuleDestroy
{
  constructor(@Inject(forwardRef(() => ConfigService)) private readonly config: ConfigService) {
    super(config.getPrismaOptions());
  }

  public async onModuleInit() {
    await this.$connect();

    const watchLevels = await this.liveStreamLevel.findMany({
      select: { level: true, points: true },
      orderBy: { level: Prisma.SortOrder.asc },
    });

    WATCH_LEVELS_CACHE.push(...watchLevels);
  }

  public async onModuleDestroy() {
    await this.$disconnect();
  }

  private castFileUrl(value: string) {
    return isURL(encodeURI(value), { require_tld: false, require_protocol: true })
      ? value
      : new URL(`/public/files/${value}`, this.config.get('APP_BE_ORIGIN')).toString();
  }

  private readonly passwordsExtension = Prisma.defineExtension({
    name: 'passwordsExtension',
    result: {
      user: {
        passwordSet: {
          needs: { password: true },
          compute: (user): boolean => {
            return Boolean(user.password);
          },
        },
      },
    },
  });

  private readonly linksExtension = Prisma.defineExtension({
    name: 'linksExtension',
    result: {
      user: {
        avatarUrl: {
          needs: { avatarUrl: true },
          compute: (user): Prisma.UserModel['avatarUrl'] => (user.avatarUrl ? this.castFileUrl(user.avatarUrl) : null),
        },
      },
      creatorSettingsMetadata: {
        faviconUrl: {
          needs: { faviconUrl: true },
          compute: (settings): Prisma.CreatorSettingsMetadataModel['faviconUrl'] =>
            settings.faviconUrl ? this.castFileUrl(settings.faviconUrl) : null,
        },
        appleTouchIconUrl: {
          needs: { appleTouchIconUrl: true },
          compute: (settings): Prisma.CreatorSettingsMetadataModel['appleTouchIconUrl'] =>
            settings.appleTouchIconUrl ? this.castFileUrl(settings.appleTouchIconUrl) : null,
        },
        ogImageUrl: {
          needs: { ogImageUrl: true },
          compute: (settings): Prisma.CreatorSettingsMetadataModel['ogImageUrl'] =>
            settings.ogImageUrl ? this.castFileUrl(settings.ogImageUrl) : null,
        },
      },
      creatorSettings: {
        siteIconUrl: {
          needs: { siteIconUrl: true },
          compute: (settings): Prisma.CreatorSettingsModel['siteIconUrl'] =>
            settings.siteIconUrl ? this.castFileUrl(settings.siteIconUrl) : null,
        },
        siteWallpaperUrl: {
          needs: { siteWallpaperUrl: true },
          compute: (settings): Prisma.CreatorSettingsModel['siteIconUrl'] =>
            settings.siteWallpaperUrl ? this.castFileUrl(settings.siteWallpaperUrl) : null,
        },
        siteBannerUrl: {
          needs: { siteBannerUrl: true },
          compute: (settings): Prisma.CreatorSettingsModel['siteIconUrl'] =>
            settings.siteBannerUrl ? this.castFileUrl(settings.siteBannerUrl) : null,
        },
        casesBannerUrl: {
          needs: { casesBannerUrl: true },
          compute: (settings): Prisma.CreatorSettingsModel['casesBannerUrl'] =>
            settings.casesBannerUrl ? this.castFileUrl(settings.casesBannerUrl) : null,
        },
        offersBannerUrl: {
          needs: { offersBannerUrl: true },
          compute: (settings): Prisma.CreatorSettingsModel['offersBannerUrl'] =>
            settings.offersBannerUrl ? this.castFileUrl(settings.offersBannerUrl) : null,
        },
        storesBannerUrl: {
          needs: { storesBannerUrl: true },
          compute: (settings): Prisma.CreatorSettingsModel['storesBannerUrl'] =>
            settings.storesBannerUrl ? this.castFileUrl(settings.storesBannerUrl) : null,
        },
        wagersBannerUrl: {
          needs: { wagersBannerUrl: true },
          compute: (settings): Prisma.CreatorSettingsModel['wagersBannerUrl'] =>
            settings.wagersBannerUrl ? this.castFileUrl(settings.wagersBannerUrl) : null,
        },
        eventsBannerUrl: {
          needs: { eventsBannerUrl: true },
          compute: (settings): Prisma.CreatorSettingsModel['eventsBannerUrl'] =>
            settings.eventsBannerUrl ? this.castFileUrl(settings.eventsBannerUrl) : null,
        },
        questsBannerUrl: {
          needs: { questsBannerUrl: true },
          compute: (settings): Prisma.CreatorSettingsModel['questsBannerUrl'] =>
            settings.questsBannerUrl ? this.castFileUrl(settings.questsBannerUrl) : null,
        },
        rafflesBannerUrl: {
          needs: { rafflesBannerUrl: true },
          compute: (settings): Prisma.CreatorSettingsModel['rafflesBannerUrl'] =>
            settings.rafflesBannerUrl ? this.castFileUrl(settings.rafflesBannerUrl) : null,
        },
        defaultBannerUrl: {
          needs: { defaultBannerUrl: true },
          compute: (settings): Prisma.CreatorSettingsModel['defaultBannerUrl'] =>
            settings.defaultBannerUrl ? this.castFileUrl(settings.defaultBannerUrl) : null,
        },
        homepageBannerUrl: {
          needs: { homepageBannerUrl: true },
          compute: (settings): Prisma.CreatorSettingsModel['homepageBannerUrl'] =>
            settings.homepageBannerUrl ? this.castFileUrl(settings.homepageBannerUrl) : null,
        },
        leaderboardsBannerUrl: {
          needs: { leaderboardsBannerUrl: true },
          compute: (settings): Prisma.CreatorSettingsModel['leaderboardsBannerUrl'] =>
            settings.leaderboardsBannerUrl ? this.castFileUrl(settings.leaderboardsBannerUrl) : null,
        },
        siteBlockOneIconUrl: {
          needs: { siteBlockOneIconUrl: true },
          compute: (settings): Prisma.CreatorSettingsModel['siteBlockOneIconUrl'] =>
            settings.siteBlockOneIconUrl ? this.castFileUrl(settings.siteBlockOneIconUrl) : null,
        },
        siteBlockTwoIconUrl: {
          needs: { siteBlockTwoIconUrl: true },
          compute: (settings): Prisma.CreatorSettingsModel['siteBlockTwoIconUrl'] =>
            settings.siteBlockTwoIconUrl ? this.castFileUrl(settings.siteBlockTwoIconUrl) : null,
        },
        siteBlockThreeIconUrl: {
          needs: { siteBlockThreeIconUrl: true },
          compute: (settings): Prisma.CreatorSettingsModel['siteBlockThreeIconUrl'] =>
            settings.siteBlockThreeIconUrl ? this.castFileUrl(settings.siteBlockThreeIconUrl) : null,
        },
      },
      liveStream: {
        thumbnailUrl: {
          needs: { thumbnailUrl: true },
          compute: (settings): Prisma.LiveStreamModel['thumbnailUrl'] => this.castFileUrl(settings.thumbnailUrl),
        },
      },
      liveStreamSettings: {
        firstBannerImageUrl: {
          needs: { firstBannerImageUrl: true },
          compute: (settings): Prisma.LiveStreamSettingsModel['firstBannerImageUrl'] =>
            settings.firstBannerImageUrl ? this.castFileUrl(settings.firstBannerImageUrl) : null,
        },
        secondBannerImageUrl: {
          needs: { secondBannerImageUrl: true },
          compute: (settings): Prisma.LiveStreamSettingsModel['secondBannerImageUrl'] =>
            settings.secondBannerImageUrl ? this.castFileUrl(settings.secondBannerImageUrl) : null,
        },
      },
      storeProduct: {
        productImage: {
          needs: { productImage: true },
          compute: (product): Prisma.StoreProductModel['productImage'] =>
            product.productImage ? this.castFileUrl(product.productImage) : null,
        },
      },
      storeRaffle: {
        raffleImage: {
          needs: { raffleImage: true },
          compute: (raffle): Prisma.StoreRaffleModel['raffleImage'] =>
            raffle.raffleImage ? this.castFileUrl(raffle.raffleImage) : null,
        },
      },
      offerPlatform: {
        platformIco: {
          needs: { platformIco: true },
          compute: (platform): Prisma.OfferPlatformModel['platformIco'] => this.castFileUrl(platform.platformIco),
        },
      },
      lootbox: {
        imageUrl: {
          needs: { imageUrl: true },
          compute: (lootbox): Prisma.LootboxModel['imageUrl'] =>
            lootbox.imageUrl ? this.castFileUrl(lootbox.imageUrl) : null,
        },
      },
      supportTicketMessage: {
        imageUrl: {
          needs: { imageUrl: true },
          compute: (message): Prisma.SupportTicketMessageModel['imageUrl'] =>
            message.imageUrl ? this.castFileUrl(message.imageUrl) : null,
        },
      },
      event: {
        imageUrl: {
          needs: { imageUrl: true },
          compute: (event): Prisma.EventModel['imageUrl'] => (event.imageUrl ? this.castFileUrl(event.imageUrl) : null),
        },
      },
      achievement: {
        ico: {
          needs: { ico: true },
          compute: (message): Prisma.AchievementModel['ico'] => (message.ico ? this.castFileUrl(message.ico) : ''),
        },
      },
      storeChallenge: {
        imgUrl: {
          needs: { imgUrl: true },
          compute: (message): Prisma.StoreChallengeModel['imgUrl'] =>
            message.imgUrl ? this.castFileUrl(message.imgUrl) : null,
        },
      },
      casinoProvider: {
        providerImage: {
          needs: { providerImage: true },
          compute: (provider): Prisma.CasinoProviderModel['providerImage'] =>
            provider.providerImage ? this.castFileUrl(provider.providerImage) : null,
        },
      },
    },
  });

  private readonly decimalToFixedExtension = Prisma.defineExtension({
    name: 'decimalToFixedExtension',
    result: {
      // storeProduct: {
      //   price: {
      //     needs: { price: true },
      //     compute: (product): string => product.price.toFixed(2),
      //   },
      // },
      storeRaffle: {
        entryCost: {
          needs: { entryCost: true },
          compute: (raffle): string => raffle.entryCost.toFixed(2),
        },
      },
      storeChallenge: {
        targetAmount: {
          needs: { targetAmount: true },
          compute: (challenge): string => challenge.targetAmount.toFixed(2),
        },
        rewardAmount: {
          needs: { rewardAmount: true },
          compute: (challenge): string => challenge.rewardAmount.toFixed(2),
        },
        cashBonus: {
          needs: { cashBonus: true },
          compute: (challenge) => (challenge.cashBonus ? challenge.cashBonus.toFixed(2) : null),
        },
      },
      challengeTemplate: {
        generalTokenReward: {
          needs: { generalTokenReward: true },
          compute: (template): string => template.generalTokenReward.toFixed(2),
        },
      },
      userChallengeProgress: {
        progressAmount: {
          needs: { progressAmount: true },
          compute: (progress): string => progress.progressAmount.toFixed(2),
        },
      },
    },
  });

  private readonly profanityExtention = Prisma.defineExtension({
    name: 'profanityExtention',
    result: {
      liveStreamMessage: {
        message: {
          needs: { message: true, isStreamer: true },
          compute: (message): Prisma.LiveStreamMessageModel['message'] => {
            const censored = (new linkifyit().match(message.message) || [])
              .reverse()
              .reduce((acc, match) => acc.slice(0, match.index) + '🔗' + acc.slice(match.lastIndex), message.message);

            if (message.isStreamer) {
              return checkProfanity(message.message, this.config.getProfanityOptions()).processedText!;
            } else {
              return checkProfanity(censored, this.config.getProfanityOptions()).processedText!;
            }
          },
        },
      },
    },
  });

  private readonly watchLevelExtension = Prisma.defineExtension({
    name: 'watchLevelExtension',
    result: {
      liveStreamUserLevel: {
        watchLevel: {
          needs: { watchPoints: true },
          compute: (record): number => {
            const level = WATCH_LEVELS_CACHE.findLast((lvl) => record.watchPoints.gte(lvl.points));
            return level ? level.level : 1;
          },
        },
      },
    },
  });

  private readonly customPagination = Prisma.defineExtension({
    name: 'customPagination',
    model: {
      $allModels: {
        async findManyWithCount<
          T,
          Query extends Pick<Prisma.Args<T, 'findMany'>, 'skip' | 'take'>,
          Options extends Omit<Prisma.Args<T, 'findMany'>, 'skip' | 'take'>,
          Result extends Prisma.Result<T, Options, 'findMany'>,
        >(this: T, query: Query, options: Options) {
          const delegate = Prisma.getExtensionContext<T>(this);

          const [total, data] = await Promise.all([
            //@ts-ignore
            delegate.count({ where: options.where ?? Prisma.skip }) as number,
            //@ts-ignore
            delegate.findMany({ ...query, ...options }) as Result,
          ]);

          return { data, total };
        },
      },
    },
  });

  public readonly $ = this.$extends(this.passwordsExtension)
    .$extends(this.linksExtension)
    .$extends(this.watchLevelExtension)
    .$extends(this.customPagination)
    .$extends(this.profanityExtention)
    .$extends(this.decimalToFixedExtension);

  public async refreshMaterializedViews(): Promise<void> {
    await Promise.all([
      this.$executeRaw`REFRESH MATERIALIZED VIEW CONCURRENTLY creators_statistics;`,
      this.$executeRaw`REFRESH MATERIALIZED VIEW CONCURRENTLY users_statistics;`,
      this.$executeRaw`REFRESH MATERIALIZED VIEW CONCURRENTLY subscriptions_statistics;`,
    ]);
  }
}
