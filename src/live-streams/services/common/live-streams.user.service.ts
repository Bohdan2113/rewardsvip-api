import { PrismaService } from '@app/common';
import { LiveStreamProvider, Prisma, UserRole } from '@app/common/prisma/.generated/client';
import { Decimal } from '@app/common/prisma/.generated/internal/prismaNamespace';
import { PaginatedResponseShape } from '@app/common/shared/dto/response/paginated.response';
import { BadRequestException, Injectable } from '@nestjs/common';
import {
  FindLiveStreamsPublicQuery,
  FindLiveStreamsPublicQuerySort,
} from 'src/live-streams/dto/requests/query/find-live-streams.public.query';
import { LiveStreamMetadataUserResponse } from 'src/live-streams/dto/responses/live-stream-watch.user.response';
import { LiveStreamPublicResponse } from 'src/live-streams/dto/responses/live-stream.public.response';
import { LiveStreamUserResponse } from 'src/live-streams/dto/responses/live-stream.user.response';

@Injectable()
export class LiveStreamsUserService {
  constructor(private readonly prisma: PrismaService) {}

  public async findAllLiveStreams(
    userId: string,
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
      { where, orderBy: order[query.sort], select: LiveStreamUserResponse.prismaSelect(userId) },
    );
  }

  public async findOneLiveStreamById(userId: string, liveStreamId: string): Promise<LiveStreamPublicResponse> {
    const liveStream = await this.prisma.$.liveStream.findFirst({
      where: { id: liveStreamId },
      select: LiveStreamUserResponse.prismaSelect(userId),
    });

    if (!liveStream) {
      throw new BadRequestException({ code: 'LIVE_STREAM_NOT_FOUND' });
    }

    return liveStream;
  }

  public async findLiveStreamsMetadata(userId: string, liveStreamId: string): Promise<LiveStreamMetadataUserResponse> {
    const liveStream = await this.prisma.$.liveStream.findFirst({
      where: { id: liveStreamId },
      select: { id: true, creator: { select: { id: true, isFaux: true } } },
    });

    if (!liveStream) {
      throw new BadRequestException({ code: 'LIVE_STREAM_NOT_FOUND' });
    }

    const [watchesCreator, watchesUser] = await Promise.all([
      this.prisma.$.liveStreamWatch.aggregate({
        _sum: { duration: true, points: true },
        where: { liveStreamId: liveStream.id },
      }),
      this.prisma.$.liveStreamWatch.aggregate({
        _sum: { duration: true, points: true },
        where: { liveStreamId: liveStream.id, userId: userId },
      }),
    ]);

    return {
      duration: watchesUser._sum.duration ?? 0,
      rate: liveStream.creator.isFaux ? 0.1 : 1.0,
      points: new Decimal(watchesUser._sum.points ?? 0),
      pointsDistributed: new Decimal(watchesCreator._sum.points ?? 0),
    };
  }
}
