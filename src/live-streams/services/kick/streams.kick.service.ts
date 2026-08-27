import { PrismaService } from '@app/common';
import {
  LiveStreamMessageProvider,
  LiveStreamProvider,
  ProviderEnum,
  UserRole,
} from '@app/common/prisma/.generated/client';
import { Injectable, Logger } from '@nestjs/common';
import { Livestream } from 'kick-api-types/payloads';
import { DateTime } from 'luxon';
import { CASINO_KICK_CATEGORY_IDS, STREAMS_KICK_UPSERT_DB_CONCURRENCY } from 'src/live-streams/live-streams.const';
import { WebSocketEvent } from 'src/live-streams/live-streams.enum';
import { LiveStreamsGateway } from 'src/live-streams/live-streams.gateway';
import { runWithBoundedConcurrency, runWithTransientPrismaRetry } from 'src/live-streams/live-streams.utils';
import { LiveStreamsNotificationsService } from 'src/live-streams/services/common/live-streams.notifications.service';
import { ApiKickService } from 'src/live-streams/services/kick/api.kick.service';
import { ChatsKickService } from 'src/live-streams/services/kick/chats.kick.service';
import { LiveMetricsService } from 'src/live-streams/services/live-metrics.service';

type PreparedKickUpsert = { stream: Livestream; userId: string };

@Injectable()
export class StreamsKickService {
  constructor(
    private readonly api: ApiKickService,
    private readonly prisma: PrismaService,
    private readonly webSockets: LiveStreamsGateway,
    private readonly chatsService: ChatsKickService,
    private readonly liveMetrics: LiveMetricsService,
    private readonly sendStreamOnlineNotification: LiveStreamsNotificationsService,
  ) {}

  private readonly logger = new Logger(StreamsKickService.name);

  public async deleteStreamMessages() {
    await this.prisma.$.liveStreamMessage.deleteMany({
      where: {
        isPinned: false,
        provider: LiveStreamMessageProvider.KICK,
        createdAt: { lte: DateTime.now().minus({ hours: 1 }).toJSDate() },
      },
    });
  }

  public async updateLiveStreams() {
    try {
      const tokens = await this.prisma.$.oAuthToken.findMany({
        select: { userId: true, accountId: true, accountSlug: true },
        where: {
          provider: ProviderEnum.KICK,
          accountSlug: { not: null, notIn: [''] },
          user: {
            isDeleted: false,
            isApproved: true,
            roles: { has: UserRole.CREATOR },
            settings: { maintanceMode: false },
          },
        },
      });

      for await (const [batch, channels] of this.api.channels(tokens.map((token) => token.accountSlug!))) {
        const broadcasters = channels.map((channel) => channel.broadcaster_user_id);

        for await (const livestreams of this.api.livestreams(broadcasters)) {
          await this.shutdownStreams(batch, livestreams);
          await this.upsertStreams(livestreams);

          await this.chatsService.subscribeChats(channels);
        }
      }

      const streamsCount = await this.prisma.$.liveStream.aggregate({ _count: true, where: { isLive: true } });
      await this.webSockets.sendToLiveStreams(WebSocketEvent.LIVE_STREAM_COUNT_UPDATED, streamsCount);

      await this.liveMetrics.writeProviderSyncOk('KICK', true, new Date().toISOString());
    } catch (e) {
      await this.liveMetrics.writeProviderSyncOk('KICK', false, new Date().toISOString());
      throw e;
    }
  }

  private async shutdownStreams(slugs: string[], livestreams: Livestream[]) {
    await this.prisma.$.oAuthToken.updateMany({
      data: { streamOnline: false },
      where: {
        streamOnline: true,
        provider: ProviderEnum.KICK,
        accountSlug: { in: slugs, notIn: livestreams.map((stream) => stream.slug) },
      },
    });

    const streams = await this.prisma.$.liveStream.updateManyAndReturn({
      select: { id: true, isLive: true, creatorId: true, viewersCount: true },
      data: { isLive: false },
      where: {
        isLive: true,
        provider: LiveStreamProvider.KICK,
        OR: [
          { creator: { isApproved: false } },
          { creator: { settings: { maintanceMode: true } } },
          { creator: { oauthTokens: { none: { provider: ProviderEnum.KICK } } } },
          { slug: { in: slugs }, createdAt: { notIn: livestreams.map((stream) => stream.started_at) } },
        ],
      },
    });

    await this.prisma.$.user.updateManyAndReturn({
      select: { id: true, isLive: true },
      data: { isLive: false },
      where: {
        isLive: true,
        liveStreams: { every: { isLive: false } },
        OR: [
          { id: { in: streams.map((stream) => stream.creatorId) } },
          { oauthTokens: { some: { provider: ProviderEnum.KICK, accountSlug: { in: slugs } } } },
        ],
      },
    });

    const streamsCount = await this.prisma.$.liveStream.aggregate({ _count: true, where: { isLive: true } });
    this.webSockets.sendToLiveStreams(WebSocketEvent.LIVE_STREAM_COUNT_UPDATED, streamsCount);

    streams.forEach((stream) => this.webSockets.sendToLiveStreams(WebSocketEvent.LIVE_STREAM_UPDATED, stream));
  }

  // Phase 1: batch the token lookup into one findMany (Kick has no GCS prep).
  // Phase 2: commit each upsert through a bounded worker pool, capping concurrent
  // interactive transactions.
  private async upsertStreams(livestreams: Livestream[]) {
    // accountSlug is @db.Citext() — the IN match is case-insensitive in the DB,
    // so no need to lowercase here. (The Map below still normalizes, since a JS
    // Map is case-sensitive and does not inherit citext folding.)
    const slugs = livestreams.map((stream) => stream.slug);
    const tokens = await this.prisma.$.oAuthToken.findMany({
      select: { userId: true, accountSlug: true },
      where: { provider: ProviderEnum.KICK, accountSlug: { in: slugs } },
    });
    const userIdBySlug = new Map(tokens.map((token) => [token.accountSlug!.toLowerCase(), token.userId]));

    const prepared: PreparedKickUpsert[] = [];
    for (const stream of livestreams) {
      const userId = userIdBySlug.get(stream.slug.toLowerCase());
      if (!userId) {
        this.logger.error(`Token for slug ${stream.slug} not found`);
        continue;
      }
      prepared.push({ stream, userId });
    }

    await runWithBoundedConcurrency(prepared, STREAMS_KICK_UPSERT_DB_CONCURRENCY, (item) =>
      this.commitStreamUpsert(item),
    );
  }

  private async commitStreamUpsert({ stream, userId }: PreparedKickUpsert): Promise<void> {
    const liveStream = await runWithTransientPrismaRetry(() =>
      this.prisma.$.$transaction(async (tx) => {
        const liveStream = await tx.liveStream.upsert({
          select: {
            id: true,
            isLive: true,
            createdAt: true,
            updatedAt: true,
            creatorId: true,
            viewersCount: true,
          },
          where: {
            provider_creatorId_createdAt: {
              creatorId: userId,
              provider: LiveStreamProvider.KICK,
              createdAt: stream.started_at,
            },
          },
          create: {
            creatorId: userId,
            provider: LiveStreamProvider.KICK,
            createdAt: stream.started_at,
            updatedAt: stream.started_at,

            slug: stream.slug,
            title: stream.stream_title,
            language: stream.language,

            thumbnailUrl: stream.thumbnail,
            viewersCount: stream.viewer_count,
            isLive: true,
            isMature: stream.has_mature_content,
            isCasino: CASINO_KICK_CATEGORY_IDS.includes(stream.category.id),
          },
          update: {
            slug: stream.slug,
            title: stream.stream_title,
            language: stream.language,
            thumbnailUrl: stream.thumbnail,
            viewersCount: stream.viewer_count,
            isLive: true,
            isMature: stream.has_mature_content,
            isCasino: CASINO_KICK_CATEGORY_IDS.includes(stream.category.id),
          },
        });

        await tx.oAuthToken.updateMany({
          where: { provider: ProviderEnum.KICK, accountSlug: stream.slug.toLowerCase() },
          data: { streamOnline: true, accountId: stream.broadcaster_user_id.toString() },
        });

        await tx.user.updateMany({ where: { id: userId }, data: { isLive: true } });

        return liveStream;
      }),
    );

    if (DateTime.fromJSDate(liveStream.createdAt).equals(DateTime.fromJSDate(liveStream.updatedAt))) {
      await this.sendStreamOnlineNotification.sendStreamStartedNotification(liveStream);
    }

    await this.webSockets.sendToLiveStreams(WebSocketEvent.LIVE_STREAM_UPDATED, liveStream);
  }
}
