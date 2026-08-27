import { PrismaService } from '@app/common';
import { LiveStreamProvider, Prisma, UserRole } from '@app/common/prisma/.generated/client';
import { PaginatedResponseShape } from '@app/common/shared/dto/response/paginated.response';
import { BadRequestException, Injectable } from '@nestjs/common';
import {
  FindLiveStreamsMessagesPublicQuery,
  FindLiveStreamsMessagesPublicQuerySort,
} from 'src/live-streams/dto/requests/query/find-live-streams-messages.public.query';
import {
  FindLiveStreamsPublicQuery,
  FindLiveStreamsPublicQuerySort,
} from 'src/live-streams/dto/requests/query/find-live-streams.public.query';
import { KickPlaybackPublicResponse } from 'src/live-streams/dto/responses/kick-playback.public.response';
import { LiveStreamMessagePublicResponse } from 'src/live-streams/dto/responses/live-stream-message.public.response';
import { LiveStreamSettingsPublicResponse } from 'src/live-streams/dto/responses/live-stream-settings.public.response';
import { LiveStreamPublicResponse } from 'src/live-streams/dto/responses/live-stream.public.response';
import { ApiKickService } from 'src/live-streams/services/kick/api.kick.service';

const KICK_PLAYBACK_LOOKUP_ATTEMPTS = 3;
const KICK_PLAYBACK_RETRY_DELAY_MS = 150;

@Injectable()
export class LiveStreamsPublicService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly apiKickService: ApiKickService,
  ) {}

  public async findAllLiveStreams(
    query: FindLiveStreamsPublicQuery,
  ): Promise<PaginatedResponseShape<LiveStreamPublicResponse>> {
    const search: Prisma.LiveStreamWhereInput[] = [
      { tags: { has: query.search ?? Prisma.skip } },
      { title: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } },
      {
        creator: {
          OR: [
            { username: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } },
            { settings: { siteTitle: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } } },
            { oauthTokens: { some: { accountSlug: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } } } },
          ],
        },
      },
    ];

    const where: Prisma.LiveStreamFindManyArgs['where'] = {
      OR: query.search ? search : Prisma.skip,
      isLive: query.isLive ?? Prisma.skip,
      isMature: query.isMature ?? Prisma.skip,
      isCasino: query.isCasino ?? Prisma.skip,
      provider: { in: query.providers ?? Prisma.skip },
      settings: { categories: query.categories ? { hasSome: query.categories } : Prisma.skip },
      creator: {
        isApproved: true,
        isDeleted: false,
        roles: { has: UserRole.CREATOR },
        settings: { maintanceMode: false },
        isFaux: query.isFaux ?? Prisma.skip,
        id: { in: query.creatorIds ?? Prisma.skip },
        casinoConnections:
          query.casinosIds || query.casinos
            ? {
                some: {
                  provider: {
                    id: { in: query.casinosIds ?? Prisma.skip },
                    default: { in: query.casinos ?? Prisma.skip },
                  },
                },
              }
            : Prisma.skip,
      },
      AND: query.isPrimary
        ? {
            OR: [
              {
                provider: LiveStreamProvider.KICK,
                creator: {
                  liveStreams: {
                    none: {
                      isLive: true,
                      provider: LiveStreamProvider.TWITCH,
                      settings: { primary: LiveStreamProvider.TWITCH },
                    },
                  },
                },
              },
              {
                provider: LiveStreamProvider.TWITCH,
                creator: {
                  liveStreams: {
                    none: {
                      isLive: true,
                      provider: LiveStreamProvider.KICK,
                      settings: { primary: LiveStreamProvider.KICK },
                    },
                  },
                },
              },
            ],
          }
        : Prisma.skip,
    };

    const order: Record<FindLiveStreamsPublicQuerySort, Prisma.LiveStreamOrderByWithRelationInput[]> = {
      [FindLiveStreamsPublicQuerySort.CREATED_AT]: [{ createdAt: query.sortOrder }],
      [FindLiveStreamsPublicQuerySort.UPDATED_AT]: [{ updatedAt: query.sortOrder }],
      [FindLiveStreamsPublicQuerySort.VIEWERS]: [{ viewersCount: query.sortOrder }],
      [FindLiveStreamsPublicQuerySort.BOOSTED]: [{ creator: { isFaux: query.sortOrder } }],
    };

    return await this.prisma.$.liveStream.findManyWithCount(
      { skip: query.skip, take: query.take },
      { where, orderBy: order[query.sort], select: LiveStreamPublicResponse.prismaSelect() },
    );
  }

  public async findOneLiveStreamById(liveStreamId: string): Promise<LiveStreamPublicResponse> {
    const liveStream = await this.prisma.$.liveStream.findFirst({
      where: {
        id: liveStreamId,
        creator: {
          roles: { has: UserRole.CREATOR },
          isApproved: true,
          isDeleted: false,
          settings: { maintanceMode: false },
        },
      },
      select: LiveStreamPublicResponse.prismaSelect(),
    });

    if (!liveStream) {
      throw new BadRequestException({ code: 'LIVE_STREAM_NOT_FOUND' });
    }

    return liveStream;
  }

  public async findLiveStreamSettings(creatorId: string): Promise<LiveStreamSettingsPublicResponse> {
    const settings = await this.prisma.$.liveStreamSettings.findFirst({
      where: {
        creatorId: creatorId,
        creator: {
          roles: { has: UserRole.CREATOR },
          isApproved: true,
          isDeleted: false,
          settings: { maintanceMode: false },
        },
      },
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

  public async findKickPlayback(slug: string): Promise<KickPlaybackPublicResponse> {
    for (let attempt = 1; attempt <= KICK_PLAYBACK_LOOKUP_ATTEMPTS; attempt++) {
      const playback = await this.findKickPlaybackOnce(slug);

      if (playback) {
        return playback;
      }

      if (attempt < KICK_PLAYBACK_LOOKUP_ATTEMPTS) {
        await this.delay(KICK_PLAYBACK_RETRY_DELAY_MS);
      }
    }

    throw new BadRequestException({ code: 'LIVE_STREAM_NOT_FOUND' });
  }

  private async findKickPlaybackOnce(slug: string): Promise<KickPlaybackPublicResponse | null> {
    for await (const metadata of this.apiKickService.metadata([slug.toLowerCase()])) {
      const playbackUrl = this.getValidKickPlaybackUrl(metadata.playback_url);

      if (playbackUrl) {
        return {
          playbackUrl,
          startTime: metadata.livestream?.created_at ?? null,
        };
      }
    }

    return null;
  }

  private getValidKickPlaybackUrl(playbackUrl: string | null | undefined) {
    if (!playbackUrl) return null;

    try {
      const url = new URL(playbackUrl);
      if (url.protocol !== 'https:') return null;
      return url.toString();
    } catch {
      return null;
    }
  }

  private async delay(milliseconds: number) {
    await new Promise((resolve) => setTimeout(resolve, milliseconds));
  }

  public async findAllLiveStreamsMessages(
    liveStreamId: string,
    query: FindLiveStreamsMessagesPublicQuery,
  ): Promise<PaginatedResponseShape<LiveStreamMessagePublicResponse>> {
    const search: Prisma.LiveStreamMessageWhereInput[] = [
      { message: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } },
    ];

    const where: Prisma.LiveStreamMessageFindManyArgs['where'] = {
      OR: query.search ? search : Prisma.skip,
      liveStreamId: liveStreamId,
      liveStream: {
        creator: {
          roles: { has: UserRole.CREATOR },
          isApproved: true,
          isDeleted: false,
          settings: { maintanceMode: false },
        },
      },
      isPinned: query.isPinned ?? Prisma.skip,
      provider: { in: query.providers ?? Prisma.skip },
      createdAt: {
        gte: query.sortOrder === Prisma.SortOrder.asc ? query.fromDate : Prisma.skip,
        lte: query.sortOrder === Prisma.SortOrder.desc ? query.fromDate : Prisma.skip,
      },
    };

    const order: Record<FindLiveStreamsMessagesPublicQuerySort, Prisma.LiveStreamMessageOrderByWithRelationInput[]> = {
      [FindLiveStreamsMessagesPublicQuerySort.CREATED_AT]: [{ createdAt: query.sortOrder }],
      [FindLiveStreamsMessagesPublicQuerySort.UPDATED_AT]: [{ updatedAt: query.sortOrder }],
    };

    const [total, data] = await Promise.all([
      this.prisma.$.liveStreamMessage.count({ where }),
      this.prisma.$.liveStreamMessage.findMany({
        where,
        take: query.take,
        orderBy: order[query.sort],
        select: LiveStreamMessagePublicResponse.prismaSelect(),
      }),
    ]);

    return { data, total };
  }
}
