import { PrismaService } from '@app/common';
import { Prisma } from '@app/common/prisma/.generated/client';
import { BadRequestException, Injectable } from '@nestjs/common';
import { FileType } from 'src/files/files.enum';
import { FilesService } from 'src/files/files.service';
import { BanUserInLiveStreamCreatorBody } from 'src/live-streams/dto/requests/body/ban-user-in-live-stream-chat.creator.body';
import { UpdateLiveStreamMessageCreatorBody } from 'src/live-streams/dto/requests/body/update-live-stream-message.creator.body';
import { UpdateLiveStreamSettingsAdminBody } from 'src/live-streams/dto/requests/body/update-live-stream-settings.admin.body';
import { UpdateLiveStreamSettingsCreatorBody } from 'src/live-streams/dto/requests/body/update-live-stream-settings.creator.body';
import { LiveStreamMessageCommonParams } from 'src/live-streams/dto/requests/params/live-stream-message.common.params';
import { LiveStreamBanCreatorResponse } from 'src/live-streams/dto/responses/live-stream-ban.creator.response';
import { LiveStreamMessagePublicResponse } from 'src/live-streams/dto/responses/live-stream-message.public.response';
import { LiveStreamSettingsPublicResponse } from 'src/live-streams/dto/responses/live-stream-settings.public.response';
import { LiveAnalyticsService } from 'src/live-streams/services/live-analytics.service';
import { LiveAnalyticsSnapshot } from 'src/live-streams/services/live-analytics.types';

@Injectable()
export class LiveStreamsAdminService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly filesService: FilesService,
    private readonly liveAnalytics: LiveAnalyticsService,
  ) {}

  public async banUserInLiveStream(
    liveStreamId: string,
    body: BanUserInLiveStreamCreatorBody,
  ): Promise<LiveStreamBanCreatorResponse> {
    const stream = await this.prisma.$.liveStream.findFirst({
      select: { id: true },
      where: { id: liveStreamId },
    });

    if (!stream) {
      throw new BadRequestException({ code: 'LIVE_STREAM_NOT_FOUND' });
    }

    return await this.prisma.liveStreamBan.create({
      select: LiveStreamBanCreatorResponse.prismaSelect(),
      data: { userId: body.userId, bannedUntil: body.bannedUntil, liveStreamId: stream.id },
    });
  }

  public async updateLiveStreamMessage(
    params: LiveStreamMessageCommonParams,
    body: UpdateLiveStreamMessageCreatorBody,
  ): Promise<LiveStreamMessagePublicResponse> {
    const message = await this.prisma.$.liveStreamMessage.findFirst({
      select: { id: true, creatorId: true },
      where: { id: params.messageId, liveStreamId: params.liveStreamId },
    });

    if (!message) {
      throw new BadRequestException({ code: 'LIVE_STREAM_MESSAGE_NOT_FOUND' });
    }

    return await this.prisma.$.liveStreamMessage.update({
      where: { id: message.id },
      select: LiveStreamMessagePublicResponse.prismaSelect(),
      data: { isPinned: body.isPinned ?? Prisma.skip },
    });
  }

  public async findLiveStreamSettings(creatorId: string): Promise<LiveStreamSettingsPublicResponse> {
    const settings = await this.prisma.$.liveStreamSettings.findFirst({
      where: { creatorId: creatorId },
      select: LiveStreamSettingsPublicResponse.prismaSelect(),
    });

    if (!settings) {
      throw new BadRequestException({ code: 'LIVE_STREAM_SETTINGS_NOT_FOUND' });
    }

    return settings;
  }

  public async findGlobalLiveStreamSettings(): Promise<LiveStreamSettingsPublicResponse> {
    const settings = await this.prisma.$.liveStreamSettings.findFirst({
      where: { creatorId: null },
      select: LiveStreamSettingsPublicResponse.prismaSelect(),
    });

    if (!settings) {
      throw new BadRequestException({ code: 'LIVE_STREAM_SETTINGS_NOT_FOUND' });
    }

    return settings;
  }

  public async updateLiveStreamSettings(
    creatorId: string,
    body: UpdateLiveStreamSettingsCreatorBody,
  ): Promise<LiveStreamSettingsPublicResponse> {
    const settings = await this.prisma.$.liveStreamSettings.findFirst({
      where: { creatorId: creatorId },
      select: { id: true, creatorId: true },
    });

    if (!settings) {
      throw new BadRequestException({ code: 'LIVE_STREAM_SETTINGS_NOT_FOUND' });
    }

    const [firstBannerImageUrl, secondBannerImageUrl] = await Promise.all([
      body.firstBannerImage ? this.filesService.uploadFile(FileType.BANNERS, body.firstBannerImage) : Prisma.skip,
      body.secondBannerImage ? this.filesService.uploadFile(FileType.BANNERS, body.secondBannerImage) : Prisma.skip,
    ]);

    return await this.prisma.$.liveStreamSettings.update({
      where: { id: settings.id },
      select: LiveStreamSettingsPublicResponse.prismaSelect(),
      data: {
        title: typeof body.title !== 'undefined' ? body.title : Prisma.skip,
        primary: typeof body.primary !== 'undefined' ? body.primary : Prisma.skip,
        categories: typeof body.categories !== 'undefined' ? body.categories : Prisma.skip,

        isUnifiedChat: typeof body.isUnifiedChat !== 'undefined' ? body.isUnifiedChat : Prisma.skip,
        isAutoEarning: typeof body.isAutoEarning !== 'undefined' ? body.isAutoEarning : Prisma.skip,
        isRewardsOverlay: typeof body.isRewardsOverlay !== 'undefined' ? body.isRewardsOverlay : Prisma.skip,

        firstBannerLinkUrl: typeof body.firstBannerLinkUrl !== 'undefined' ? body.firstBannerLinkUrl : Prisma.skip,
        firstBannerImageUrl: body.firstBannerImage === null ? body.firstBannerImage : firstBannerImageUrl,

        secondBannerLinkUrl: typeof body.secondBannerLinkUrl !== 'undefined' ? body.secondBannerLinkUrl : Prisma.skip,
        secondBannerImageUrl: body.secondBannerImage === null ? body.secondBannerImage : secondBannerImageUrl,
      },
    });
  }

  public async updateGlobalLiveStreamSettings(
    body: UpdateLiveStreamSettingsAdminBody,
  ): Promise<LiveStreamSettingsPublicResponse> {
    const settings = await this.prisma.$.liveStreamSettings.findFirst({
      where: { creatorId: null },
      select: { id: true, creatorId: true },
    });

    if (!settings) {
      throw new BadRequestException({ code: 'LIVE_STREAM_SETTINGS_NOT_FOUND' });
    }

    const [firstBannerImageUrl, secondBannerImageUrl] = await Promise.all([
      body.firstBannerImage ? this.filesService.uploadFile(FileType.BANNERS, body.firstBannerImage) : Prisma.skip,
      body.secondBannerImage ? this.filesService.uploadFile(FileType.BANNERS, body.secondBannerImage) : Prisma.skip,
    ]);

    return await this.prisma.$.$transaction(async (tx) => {
      const updated = await tx.liveStreamSettings.update({
        where: { id: settings.id },
        select: LiveStreamSettingsPublicResponse.prismaSelect(),
        data: {
          title: typeof body.title !== 'undefined' ? body.title : Prisma.skip,
          primary: typeof body.primary !== 'undefined' ? body.primary : Prisma.skip,
          categories: typeof body.categories !== 'undefined' ? body.categories : Prisma.skip,

          isUnifiedChat: typeof body.isUnifiedChat !== 'undefined' ? body.isUnifiedChat : Prisma.skip,
          isAutoEarning: typeof body.isAutoEarning !== 'undefined' ? body.isAutoEarning : Prisma.skip,
          isNativePlayer: typeof body.isNativePlayer !== 'undefined' ? body.isNativePlayer : Prisma.skip,
          isRewardsOverlay: typeof body.isRewardsOverlay !== 'undefined' ? body.isRewardsOverlay : Prisma.skip,

          firstBannerLinkUrl: typeof body.firstBannerLinkUrl !== 'undefined' ? body.firstBannerLinkUrl : Prisma.skip,
          firstBannerImageUrl: body.firstBannerImage === null ? body.firstBannerImage : firstBannerImageUrl,

          secondBannerLinkUrl: typeof body.secondBannerLinkUrl !== 'undefined' ? body.secondBannerLinkUrl : Prisma.skip,
          secondBannerImageUrl: body.secondBannerImage === null ? body.secondBannerImage : secondBannerImageUrl,
        },
      });

      await tx.liveStreamSettings.updateMany({
        where: { id: { not: updated.id } },
        data: { isNativePlayer: updated.isNativePlayer },
      });

      return updated;
    });
  }

  public async getLiveAnalytics(): Promise<LiveAnalyticsSnapshot> {
    const snap = await this.liveAnalytics.getSnapshot();
    return (
      snap ?? {
        generatedAt: new Date().toISOString(),
        totals: {
          activeStreams: 0,
          onsite: 0,
          loggedIn: 0,
          anonymous: 0,
          providerViewers: 0,
          captureRatio: 0,
          peakToday: 0,
        },
        byProvider: [],
        streams: [],
      }
    );
  }
}
