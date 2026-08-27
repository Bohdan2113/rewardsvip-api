import { PrismaService } from '@app/common';
import {
  LiveStreamMessageProvider,
  LiveStreamProvider,
  ProviderEnum,
  UserRole,
} from '@app/common/prisma/.generated/client';
import { Injectable, Logger } from '@nestjs/common';
import { HelixStream } from '@twurple/api';
import crypto from 'crypto';
import { DateTime } from 'luxon';
import { FileType } from 'src/files/files.enum';
import { FilesService } from 'src/files/files.service';
import { CASINO_TWITCH_CATEGORY_IDS, STREAMS_TWITCH_UPSERT_DB_CONCURRENCY } from 'src/live-streams/live-streams.const';
import { WebSocketEvent } from 'src/live-streams/live-streams.enum';
import { LiveStreamsGateway } from 'src/live-streams/live-streams.gateway';
import { runWithBoundedConcurrency, runWithTransientPrismaRetry } from 'src/live-streams/live-streams.utils';
import { LiveStreamsNotificationsService } from 'src/live-streams/services/common/live-streams.notifications.service';
import { LiveMetricsService } from 'src/live-streams/services/live-metrics.service';
import { ApiTwitchService } from 'src/live-streams/services/twitch/api.twitch.service';
import { ChatsTwitchService } from 'src/live-streams/services/twitch/chats.twitch.service';

type PreparedTwitchUpsert = { stream: HelixStream; userId: string; thumbnailUrl: string };

@Injectable()
export class StreamsTwitchService {
  constructor(
    private readonly api: ApiTwitchService,
    private readonly prisma: PrismaService,
    private readonly filesService: FilesService,
    private readonly webSockets: LiveStreamsGateway,
    private readonly chatsService: ChatsTwitchService,
    private readonly sendStreamOnlineNotification: LiveStreamsNotificationsService,
    private readonly liveMetrics: LiveMetricsService,
  ) {}

  private readonly logger = new Logger(StreamsTwitchService.name);

  public async deleteStreamMessages() {
    await this.prisma.$.liveStreamMessage.deleteMany({
      where: {
        isPinned: false,
        provider: LiveStreamMessageProvider.TWITCH,
        createdAt: { lte: DateTime.now().minus({ hours: 1 }).toJSDate() },
      },
    });
  }

  public async updateLiveStreams() {
    try {
      const tokens = await this.prisma.$.oAuthToken.findMany({
        select: { userId: true, accountId: true, accountSlug: true },
        where: {
          provider: ProviderEnum.TWITCH,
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
        const broadcasters = channels.map((channel) => channel.name);

        for await (const livestreams of this.api.livestreams(broadcasters)) {
          await this.shutdownStreams(batch, livestreams);
          await this.upsertStreams(livestreams);

          await this.chatsService.subscribeChats(channels);
        }
      }

      const streamsCount = await this.prisma.$.liveStream.aggregate({ _count: true, where: { isLive: true } });
      await this.webSockets.sendToLiveStreams(WebSocketEvent.LIVE_STREAM_COUNT_UPDATED, streamsCount);

      await this.liveMetrics.writeProviderSyncOk('TWITCH', true, new Date().toISOString());
    } catch (e) {
      await this.liveMetrics.writeProviderSyncOk('TWITCH', false, new Date().toISOString());
      throw e;
    }
  }

  private async shutdownStreams(slugs: string[], livestreams: HelixStream[]) {
    await this.prisma.$.oAuthToken.updateMany({
      data: { streamOnline: false, updatedAt: DateTime.now().toJSDate() },
      where: {
        streamOnline: true,
        provider: ProviderEnum.TWITCH,
        accountSlug: { in: slugs, notIn: livestreams.map((stream) => stream.userName) },
      },
    });

    const streams = await this.prisma.$.liveStream.updateManyAndReturn({
      select: { id: true, isLive: true, creatorId: true, viewersCount: true },
      data: { isLive: false },
      where: {
        isLive: true,
        provider: LiveStreamProvider.TWITCH,
        OR: [
          { creator: { isApproved: false } },
          { creator: { settings: { maintanceMode: true } } },
          { creator: { oauthTokens: { none: { provider: ProviderEnum.TWITCH } } } },
          { slug: { in: slugs }, createdAt: { notIn: livestreams.map((stream) => stream.startDate) } },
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
          { oauthTokens: { some: { provider: ProviderEnum.TWITCH, accountSlug: { in: slugs } } } },
        ],
      },
    });

    const streamsCount = await this.prisma.$.liveStream.aggregate({ _count: true, where: { isLive: true } });
    this.webSockets.sendToLiveStreams(WebSocketEvent.LIVE_STREAM_COUNT_UPDATED, streamsCount);

    streams.forEach((stream) => this.webSockets.sendToLiveStreams(WebSocketEvent.LIVE_STREAM_UPDATED, stream));
  }

  private async resolveThumbnailUrl(stream: HelixStream): Promise<string> {
    const sourceUrl = stream.getThumbnailUrl(1280, 720);
    const hash = crypto.createHash('md5').update(stream.id).digest('base64url');

    try {
      return await this.filesService.uploadFileViaUrl(FileType.LIVE_STREAM, sourceUrl, hash);
    } catch (error) {
      this.logger.error(`Failed to upload Twitch thumbnail for ${stream.userName}; using source URL`, error);
      return sourceUrl;
    }
  }

  // Phase 1 (parallel, full API page): batch the token lookup into one findMany,
  // resolve the GCS thumbnail per stream. Phase 2 (bounded worker pool): commit the
  // DB transaction. This caps concurrent interactive transactions at the pool size
  // while leaving token/GCS I/O uncapped.
  private async upsertStreams(livestreams: HelixStream[]) {
    // accountSlug is @db.Citext() — the IN match is case-insensitive in the DB,
    // so no need to lowercase here. (The Map below still normalizes, since a JS
    // Map is case-sensitive and does not inherit citext folding.)
    const slugs = livestreams.map((stream) => stream.userName);
    const tokens = await this.prisma.$.oAuthToken.findMany({
      select: { userId: true, accountSlug: true },
      where: { provider: ProviderEnum.TWITCH, accountSlug: { in: slugs } },
    });
    const userIdBySlug = new Map(tokens.map((token) => [token.accountSlug!.toLowerCase(), token.userId]));

    const prepResults = await Promise.allSettled(
      livestreams.map((stream) => this.prepareStreamUpsert(stream, userIdBySlug)),
    );

    const prepared: PreparedTwitchUpsert[] = [];
    const failures: unknown[] = [];
    for (const result of prepResults) {
      if (result.status === 'rejected') {
        failures.push(result.reason);
      } else if (result.value) {
        prepared.push(result.value);
      }
    }

    try {
      await runWithBoundedConcurrency(prepared, STREAMS_TWITCH_UPSERT_DB_CONCURRENCY, (item) =>
        this.commitStreamUpsert(item),
      );
    } catch (error) {
      if (error instanceof AggregateError) {
        failures.push(...error.errors);
      } else {
        failures.push(error);
      }
    }

    if (failures.length > 0) {
      throw new AggregateError(failures, `${failures.length} Twitch stream upsert(s) failed`);
    }
  }

  private async prepareStreamUpsert(
    stream: HelixStream,
    userIdBySlug: Map<string, string>,
  ): Promise<PreparedTwitchUpsert | null> {
    const userId = userIdBySlug.get(stream.userName.toLowerCase());
    if (!userId) {
      this.logger.error(`Token for slug ${stream.userName} not found`);
      return null;
    }
    const thumbnailUrl = await this.resolveThumbnailUrl(stream);
    return { stream, userId, thumbnailUrl };
  }

  private async commitStreamUpsert({ stream, userId, thumbnailUrl }: PreparedTwitchUpsert): Promise<void> {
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
              provider: LiveStreamProvider.TWITCH,
              createdAt: stream.startDate,
            },
          },
          create: {
            creator: { connect: { id: userId } },
            provider: LiveStreamProvider.TWITCH,
            createdAt: stream.startDate,
            updatedAt: stream.startDate,

            slug: stream.userName,
            title: stream.title,
            tags: stream.tags ?? [],
            language: stream.language,
            isLive: true,
            isMature: stream.isMature,
            viewersCount: stream.viewers,
            thumbnailUrl: thumbnailUrl,
            isCasino: CASINO_TWITCH_CATEGORY_IDS.includes(stream.gameId),
          },
          update: {
            slug: stream.userName,
            title: stream.title,
            tags: stream.tags ?? [],
            language: stream.language,
            isLive: true,
            isMature: stream.isMature,
            viewersCount: stream.viewers,
            thumbnailUrl: thumbnailUrl,
            isCasino: CASINO_TWITCH_CATEGORY_IDS.includes(stream.gameId),
          },
        });

        await tx.oAuthToken.updateMany({
          where: { provider: ProviderEnum.TWITCH, accountSlug: stream.userName.toLowerCase() },
          data: { streamOnline: true, accountId: stream.userId.toString() },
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
