import { BadRequestException, Injectable } from '@nestjs/common';
import { checkProfanity } from 'glin-profanity';
import { UpdateSettingsMetadataCreatorBody } from 'src/settings/dto/requests/body/update-settings-metadata.creator.body';
import { SettingsMetadataCreatorResponse } from 'src/settings/dto/responses/settings-metadata.creator.response';
import { ConfigService, PrismaService } from '../../../libs/common/src';
import { Prisma } from '../../../libs/common/src/prisma/.generated/client';
import { FileType } from '../../files/files.enum';
import { FilesService } from '../../files/files.service';
import { UpdateSettingsCreatorBody } from '../dto/requests/body/update-settings.creator.body';
import { SettingsCreatorResponse } from '../dto/responses/settings.creator.response';

@Injectable()
export class SettingsCreatorService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
    private readonly files: FilesService,
  ) {}

  public async getSettings(creatorId: string): Promise<SettingsCreatorResponse> {
    return this.prisma.$.creatorSettings.findFirstOrThrow({
      select: SettingsCreatorResponse.prismaSelect(),
      where: { userId: creatorId },
    });
  }

  public async getSettingsMetadata(creatorId: string): Promise<SettingsMetadataCreatorResponse> {
    return this.prisma.$.creatorSettingsMetadata.findFirstOrThrow({
      select: SettingsMetadataCreatorResponse.prismaSelect(),
      where: { settings: { userId: creatorId } },
    });
  }

  public async updateSettings(creatorId: string, body: UpdateSettingsCreatorBody): Promise<SettingsCreatorResponse> {
    if (typeof body.siteSlug === 'string') {
      const slugExists = await this.prisma.$.creatorSettings.findFirst({
        select: { siteSlug: true },
        where: { siteSlug: body.siteSlug, userId: { not: creatorId } },
      });

      if (slugExists) {
        throw new BadRequestException({ code: 'CREATOR_SLUG_ALREADY_EXISTS' });
      }
      if (checkProfanity(body.siteSlug, this.config.getProfanityOptions()).containsProfanity) {
        throw new BadRequestException({ code: 'CREATOR_SLUG_CONTAINS_PROHIBITED_WORDS' });
      }
    }

    if (checkProfanity(body.siteTitle ?? '', this.config.getProfanityOptions()).containsProfanity) {
      throw new BadRequestException({ code: 'CREATOR_SITE_TITLE_CONTAINS_PROHIBITED_WORDS' });
    }
    if (checkProfanity(body.siteDescription ?? '', this.config.getProfanityOptions()).containsProfanity) {
      throw new BadRequestException({ code: 'CREATOR_SITE_DESCRIPTION_CONTAINS_PROHIBITED_WORDS' });
    }

    const [
      siteIconUrl,
      siteWallpaperUrl,
      siteBannerUrl,
      casesBannerUrl,
      offersBannerUrl,
      storesBannerUrl,
      wagersBannerUrl,
      eventsBannerUrl,
      questsBannerUrl,
      rafflesBannerUrl,
      defaultBannerUrl,
      homepageBannerUrl,
      leaderboardsBannerUrl,
      siteBlockOneIconUrl,
      siteBlockTwoIconUrl,
      siteBlockThreeIconUrl,
    ] = await Promise.all([
      body.siteIcon ? this.files.uploadFile(FileType.ICONS, body.siteIcon) : Prisma.skip,
      body.siteWallpaper ? this.files.uploadFile(FileType.WALLPAPERS, body.siteWallpaper) : Prisma.skip,
      body.siteBanner ? this.files.uploadFile(FileType.BANNERS, body.siteBanner) : Prisma.skip,
      body.casesBanner ? this.files.uploadFile(FileType.BANNERS, body.casesBanner) : Prisma.skip,
      body.offersBanner ? this.files.uploadFile(FileType.BANNERS, body.offersBanner) : Prisma.skip,
      body.storesBanner ? this.files.uploadFile(FileType.BANNERS, body.storesBanner) : Prisma.skip,
      body.wagersBanner ? this.files.uploadFile(FileType.BANNERS, body.wagersBanner) : Prisma.skip,
      body.eventsBanner ? this.files.uploadFile(FileType.BANNERS, body.eventsBanner) : Prisma.skip,
      body.questsBanner ? this.files.uploadFile(FileType.BANNERS, body.questsBanner) : Prisma.skip,
      body.rafflesBanner ? this.files.uploadFile(FileType.BANNERS, body.rafflesBanner) : Prisma.skip,
      body.defaultBanner ? this.files.uploadFile(FileType.BANNERS, body.defaultBanner) : Prisma.skip,
      body.homepageBanner ? this.files.uploadFile(FileType.BANNERS, body.homepageBanner) : Prisma.skip,
      body.leaderboardsBanner ? this.files.uploadFile(FileType.BANNERS, body.leaderboardsBanner) : Prisma.skip,
      body.siteBlockOneIcon ? this.files.uploadFile(FileType.ICONS, body.siteBlockOneIcon) : Prisma.skip,
      body.siteBlockTwoIcon ? this.files.uploadFile(FileType.ICONS, body.siteBlockTwoIcon) : Prisma.skip,
      body.siteBlockThreeIcon ? this.files.uploadFile(FileType.ICONS, body.siteBlockThreeIcon) : Prisma.skip,
    ]);

    return await this.prisma.$.creatorSettings.update({
      select: SettingsCreatorResponse.prismaSelect(),
      where: { userId: creatorId },
      data: {
        maintanceMode: body.maintanceMode ?? Prisma.skip,

        siteSlug: body.siteSlug ?? Prisma.skip,
        siteIconUrl: body.siteIcon === null ? null : siteIconUrl,
        siteWallpaperUrl: body.siteWallpaper === null ? null : siteWallpaperUrl,
        siteBannerUrl: body.siteBanner === null ? null : siteBannerUrl,
        casesBannerUrl: body.casesBanner === null ? null : casesBannerUrl,
        offersBannerUrl: body.offersBanner === null ? null : offersBannerUrl,
        storesBannerUrl: body.storesBanner === null ? null : storesBannerUrl,
        wagersBannerUrl: body.wagersBanner === null ? null : wagersBannerUrl,
        eventsBannerUrl: body.eventsBanner === null ? null : eventsBannerUrl,
        questsBannerUrl: body.questsBanner === null ? null : questsBannerUrl,
        rafflesBannerUrl: body.rafflesBanner === null ? null : rafflesBannerUrl,
        defaultBannerUrl: body.defaultBanner === null ? null : defaultBannerUrl,
        homepageBannerUrl: body.homepageBanner === null ? null : homepageBannerUrl,
        leaderboardsBannerUrl: body.leaderboardsBanner === null ? null : leaderboardsBannerUrl,

        kickUrl: typeof body.kickUrl !== 'undefined' ? body.kickUrl : Prisma.skip,
        twitchUrl: typeof body.twitchUrl !== 'undefined' ? body.twitchUrl : Prisma.skip,
        discordUrl: typeof body.discordUrl !== 'undefined' ? body.discordUrl : Prisma.skip,
        twitterUrl: typeof body.twitterUrl !== 'undefined' ? body.twitterUrl : Prisma.skip,
        youtubeUrl: typeof body.youtubeUrl !== 'undefined' ? body.youtubeUrl : Prisma.skip,
        instagramUrl: typeof body.instagramUrl !== 'undefined' ? body.instagramUrl : Prisma.skip,

        siteTitle: typeof body.siteTitle !== 'undefined' ? body.siteTitle : Prisma.skip,
        siteDescription: typeof body.siteDescription !== 'undefined' ? body.siteDescription : Prisma.skip,
        sitePrimaryColor: typeof body.sitePrimaryColor !== 'undefined' ? body.sitePrimaryColor : Prisma.skip,
        siteCallToActionText:
          typeof body.siteCallToActionText !== 'undefined' ? body.siteCallToActionText : Prisma.skip,

        siteBlockOneTitle: typeof body.siteBlockOneTitle !== 'undefined' ? body.siteBlockOneTitle : Prisma.skip,
        siteBlockOneSubtitle:
          typeof body.siteBlockOneSubtitle !== 'undefined' ? body.siteBlockOneSubtitle : Prisma.skip,
        siteBlockOneIconUrl: body.siteBlockOneIcon === null ? null : siteBlockOneIconUrl,

        siteBlockTwoTitle: typeof body.siteBlockTwoTitle !== 'undefined' ? body.siteBlockTwoTitle : Prisma.skip,
        siteBlockTwoSubtitle:
          typeof body.siteBlockTwoSubtitle !== 'undefined' ? body.siteBlockTwoSubtitle : Prisma.skip,
        siteBlockTwoIconUrl: body.siteBlockTwoIcon === null ? null : siteBlockTwoIconUrl,

        siteBlockThreeTitle: typeof body.siteBlockThreeTitle !== 'undefined' ? body.siteBlockThreeTitle : Prisma.skip,
        siteBlockThreeSubtitle:
          typeof body.siteBlockThreeSubtitle !== 'undefined' ? body.siteBlockThreeSubtitle : Prisma.skip,
        siteBlockThreeIconUrl: body.siteBlockThreeIcon === null ? null : siteBlockThreeIconUrl,
      },
    });
  }

  public async updateSettingsMetadata(
    creatorId: string,
    body: UpdateSettingsMetadataCreatorBody,
  ): Promise<SettingsMetadataCreatorResponse> {
    const creatorSettings = await this.prisma.$.creatorSettings.findFirstOrThrow({
      select: { metadataId: true },
      where: { userId: creatorId },
    });

    const [faviconUrl, ogImageUrl, appleTouchIconUrl] = await Promise.all([
      body.favicon ? this.files.uploadFile(FileType.ICONS, body.favicon) : Prisma.skip,
      body.ogImage ? this.files.uploadFile(FileType.ICONS, body.ogImage) : Prisma.skip,
      body.appleTouchIcon ? this.files.uploadFile(FileType.ICONS, body.appleTouchIcon) : Prisma.skip,
    ]);

    return await this.prisma.$.creatorSettingsMetadata.update({
      select: SettingsMetadataCreatorResponse.prismaSelect(),
      where: { id: creatorSettings.metadataId },
      data: {
        robotsIndex: body.robotsIndex ?? Prisma.skip,
        keywords: typeof body.keywords !== 'undefined' ? body.keywords : Prisma.skip,
        metaTitle: typeof body.metaTitle !== 'undefined' ? body.metaTitle : Prisma.skip,
        canonicalUrl: typeof body.canonicalUrl !== 'undefined' ? body.canonicalUrl : Prisma.skip,
        titleSeparator: typeof body.titleSeparator !== 'undefined' ? body.titleSeparator : Prisma.skip,
        metaDescription: typeof body.metaDescription !== 'undefined' ? body.metaDescription : Prisma.skip,

        faviconUrl: body.favicon === null ? null : faviconUrl,
        ogImageUrl: body.ogImage === null ? null : ogImageUrl,
        appleTouchIconUrl: body.appleTouchIcon === null ? null : appleTouchIconUrl,
      },
    });
  }
}
