import { LiveStreamsErrorCodes } from '@app/common/exception/error-domains';
import { OAuthErrorCodes } from '@app/common/exception/error-domains/oauth-errors.domain';
import {
  LiveStreamCategory,
  LiveStreamMessageProvider,
  LiveStreamProvider,
  Prisma,
  ProviderEnum,
  UserRole,
} from '@app/common/prisma/.generated/client';
import { AllowedRoles } from '@app/common/shared/decorators/roles.decorator';
import { Inject, Logger, UseGuards, UsePipes, ValidationPipe, forwardRef } from '@nestjs/common';
import {
  ConnectedSocket,
  GatewayMetadata,
  MessageBody,
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
  WsException,
} from '@nestjs/websockets';
import { NestGateway } from '@nestjs/websockets/interfaces/nest-gateway.interface';
import * as Sentry from '@sentry/nestjs';
import { DateTime } from 'luxon';
import { MurLock } from 'murlock';
import { DefaultEventsMap, Server, Socket } from 'socket.io';
import { AuthWsGuard } from 'src/auth/guards/auth-ws.guard';
import { SendLiveStreamMessageUserBody } from 'src/live-streams/dto/requests/body/send-live-stream-message.user.body';
import { LiveStreamCommonParams } from 'src/live-streams/dto/requests/params/live-stream.common.params';
import { LiveStreamMessagePublicResponse } from 'src/live-streams/dto/responses/live-stream-message.public.response';
import { WebSocketEvent, WebsocketRoomPrefix } from 'src/live-streams/live-streams.enum';
import { WebSocketsPayloads } from 'src/live-streams/live-streams.interface';
import { ApiKickService } from 'src/live-streams/services/kick/api.kick.service';
import { LiveAnalyticsService } from 'src/live-streams/services/live-analytics.service';
import { LiveMetricsService } from 'src/live-streams/services/live-metrics.service';
import { ApiTwitchService } from 'src/live-streams/services/twitch/api.twitch.service';
import { PrismaService } from '../../libs/common/src';

/**
 * How many streams are persisted concurrently during the watchpoints sync.
 * Each stream opens its own short transaction; an unbounded fan-out exhausted
 * the Postgres pool during the 2026-07-02 incident.
 */
const WATCHPOINTS_SYNC_CONCURRENCY = 5;

@WebSocketGateway<GatewayMetadata>({ namespace: 'live-streams' })
@UsePipes(new ValidationPipe({ transform: true, exceptionFactory: (errors) => new WsException(errors) }))
export class LiveStreamsGateway implements NestGateway, OnGatewayConnection, OnGatewayDisconnect {
  constructor(
    private readonly prisma: PrismaService,
    private readonly apiKickService: ApiKickService,
    private readonly apiTwitchService: ApiTwitchService,
    @Inject(forwardRef(() => LiveAnalyticsService))
    private readonly liveAnalytics: LiveAnalyticsService,
    private readonly liveMetrics: LiveMetricsService,
  ) {}

  private readonly logger = new Logger(LiveStreamsGateway.name);

  @WebSocketServer()
  private readonly server!: Server<DefaultEventsMap, DefaultEventsMap, DefaultEventsMap, Pick<Express.User, 'id'>>;

  public async handleConnection(
    socket: Socket<DefaultEventsMap, DefaultEventsMap, DefaultEventsMap, Pick<Express.User, 'id'>>,
  ) {
    if (!socket.request.isAuthenticated()) {
      return await socket.send(WebSocketEvent.NOT_AUTHORIZED);
    }

    await socket.send(WebSocketEvent.AUTHORIZED);
    await socket.join(`${WebsocketRoomPrefix.PRIVATE}${socket.request.user.id}`);

    Object.assign<typeof socket.data, typeof socket.data>(socket.data, { id: socket.request.user.id });

    if (this.isAdminSocket(socket)) {
      await socket.join(WebsocketRoomPrefix.ADMIN_METRICS);
    }

    return this.logger.debug(`User connected: ${socket.request.user!.id}`);
  }

  private isAdminSocket(
    socket: Socket<DefaultEventsMap, DefaultEventsMap, DefaultEventsMap, Pick<Express.User, 'id'>>,
  ): boolean {
    return !!socket.request.user?.roles.includes(UserRole.ADMIN);
  }

  public async handleDisconnect(
    socket: Socket<DefaultEventsMap, DefaultEventsMap, DefaultEventsMap, Pick<Express.User, 'id'>>,
  ) {
    if (!socket.request.isAuthenticated()) {
      return await socket.send(WebSocketEvent.NOT_AUTHORIZED);
    }

    return this.logger.debug(`User disconnected: ${socket.request.user!.id}`);
  }

  public sendToLiveStreams<T extends WebSocketEvent>(event: T, payload?: WebSocketsPayloads[T]) {
    return this.server.emit(event, payload);
  }

  public sendToLiveStream<T extends WebSocketEvent>(liveStreamId: string, event: T, payload?: WebSocketsPayloads[T]) {
    return this.server.to(`${WebsocketRoomPrefix.CHAT}${liveStreamId}`).emit(event, payload);
  }

  /** Cluster-wide room size via the redis-adapter. */
  public async countRoom(prefix: WebsocketRoomPrefix, streamId: string): Promise<number> {
    try {
      // Must be fetchSockets(): it is the only room-membership call the sharded
      // redis-adapter fans out cluster-wide. allSockets() counts only sockets
      // local to this process — always 0 on the api-worker, which is where the
      // analytics collector runs.
      const sockets = await this.server.in(`${prefix}${streamId}`).fetchSockets();
      return sockets.length;
    } catch (error) {
      this.logger.warn(`Failed to count room ${prefix}${streamId}: ${this.getErrorMessage(error)}`);
      return 0;
    }
  }

  /** Broadcast the latest analytics snapshot to admins. */
  public emitAnalytics(snapshot: import('./services/live-analytics.types').LiveAnalyticsSnapshot) {
    try {
      this.server.to(WebsocketRoomPrefix.ADMIN_METRICS).emit(WebSocketEvent.LIVE_STREAM_ANALYTICS_UPDATED, snapshot);
    } catch (error) {
      this.logger.warn(`Failed to emit live analytics: ${this.getErrorMessage(error)}`);
    }
  }

  @SubscribeMessage('join-presence')
  public async handleJoinPresence(
    @ConnectedSocket() client: Socket<DefaultEventsMap, DefaultEventsMap, DefaultEventsMap, Pick<Express.User, 'id'>>,
    @MessageBody() body: LiveStreamCommonParams,
  ) {
    if (!body?.liveStreamId) return;
    await client.join(`${WebsocketRoomPrefix.PRESENCE}${body.liveStreamId}`);
  }

  @SubscribeMessage('leave-presence')
  public async handleLeavePresence(
    @ConnectedSocket() client: Socket<DefaultEventsMap, DefaultEventsMap, DefaultEventsMap, Pick<Express.User, 'id'>>,
    @MessageBody() body: LiveStreamCommonParams,
  ) {
    if (!body?.liveStreamId) return;
    await client.leave(`${WebsocketRoomPrefix.PRESENCE}${body.liveStreamId}`);
  }

  @SubscribeMessage('join-chat')
  public async joinChat(
    @MessageBody() body: LiveStreamCommonParams,
    @ConnectedSocket() socket: Socket<DefaultEventsMap, DefaultEventsMap, DefaultEventsMap, Pick<Express.User, 'id'>>,
  ) {
    const liveStream = await this.prisma.$.liveStream.findFirst({
      select: { id: true },
      where: {
        id: body.liveStreamId,
        creator: {
          roles: { has: UserRole.CREATOR },
          isApproved: true,
          isDeleted: false,
          settings: { maintanceMode: false },
        },
      },
    });

    if (!liveStream) {
      throw new WsException({ code: LiveStreamsErrorCodes.LIVE_STREAM_NOT_FOUND });
    }

    await socket.join(`${WebsocketRoomPrefix.CHAT}${liveStream.id}`);
  }

  @SubscribeMessage('leave-chat')
  public async leaveChat(
    @MessageBody() body: LiveStreamCommonParams,
    @ConnectedSocket() socket: Socket<DefaultEventsMap, DefaultEventsMap, DefaultEventsMap, Pick<Express.User, 'id'>>,
  ) {
    const liveStream = await this.prisma.$.liveStream.findFirst({
      select: { id: true },
      where: { id: body.liveStreamId },
    });

    if (!liveStream) {
      throw new WsException({ code: LiveStreamsErrorCodes.LIVE_STREAM_NOT_FOUND });
    }

    await socket.leave(`${WebsocketRoomPrefix.CHAT}${liveStream.id}`);
  }

  @UseGuards(AuthWsGuard)
  @AllowedRoles([UserRole.USER])
  @SubscribeMessage('join-stream')
  public async joinStream(
    @MessageBody() body: LiveStreamCommonParams,
    @ConnectedSocket() socket: Socket<DefaultEventsMap, DefaultEventsMap, DefaultEventsMap, Pick<Express.User, 'id'>>,
  ) {
    const liveStream = await this.prisma.$.liveStream.findFirst({
      select: { id: true, creatorId: true, provider: true },
      where: {
        id: body.liveStreamId,
        isLive: true,
        creator: {
          roles: { has: UserRole.CREATOR },
          isApproved: true,
          isDeleted: false,
          settings: { maintanceMode: false },
        },
      },
    });

    if (!liveStream) {
      throw new WsException({ code: LiveStreamsErrorCodes.LIVE_STREAM_NOT_FOUND });
    }

    const subscription = await this.prisma.$.subscription.findFirst({
      select: { id: true },
      where: { subscriberId: socket.data.id, subscribedToId: liveStream.creatorId },
    });

    if (!subscription) {
      throw new WsException({ code: LiveStreamsErrorCodes.LIVE_STREAM_WATCH_PROOF_REQUIRED });
    }

    const sockets = await this.server.in(`${WebsocketRoomPrefix.PRIVATE}${socket.data.id}`).fetchSockets();

    for (const socket of sockets) {
      const watchrooms = [...socket.rooms.keys()]
        .filter((room) => room.startsWith(WebsocketRoomPrefix.WATCH))
        .filter((room) => room !== `${WebsocketRoomPrefix.WATCH}${liveStream.id}`);

      await Promise.all(watchrooms.map((room) => socket.leave(room)));
    }

    return await socket.join(`${WebsocketRoomPrefix.WATCH}${liveStream.id}`);
  }

  @UseGuards(AuthWsGuard)
  @AllowedRoles([UserRole.USER])
  @SubscribeMessage('leave-stream')
  public async leaveStream(
    @MessageBody() body: LiveStreamCommonParams,
    @ConnectedSocket() socket: Socket<DefaultEventsMap, DefaultEventsMap, DefaultEventsMap, Pick<Express.User, 'id'>>,
  ) {
    const liveStream = await this.prisma.$.liveStream.findFirst({
      select: { id: true },
      where: { id: body.liveStreamId },
    });

    if (!liveStream) {
      throw new WsException({ code: LiveStreamsErrorCodes.LIVE_STREAM_NOT_FOUND });
    }

    return await socket.leave(`${WebsocketRoomPrefix.WATCH}${liveStream.id}`);
  }

  @UseGuards(AuthWsGuard)
  @AllowedRoles([UserRole.USER])
  @SubscribeMessage('send-internal-message')
  public async sendInternalMessage(
    @MessageBody() body: SendLiveStreamMessageUserBody,
    @ConnectedSocket() socket: Socket<DefaultEventsMap, DefaultEventsMap, DefaultEventsMap, Pick<Express.User, 'id'>>,
  ) {
    const [liveStream, banExist] = await Promise.all([
      this.prisma.$.liveStream.findFirst({
        select: { id: true, provider: true, creatorId: true },
        where: { id: body.liveStreamId },
      }),
      this.prisma.liveStreamBan.findFirst({
        select: { bannedUntil: true },
        where: {
          userId: socket.data.id,
          bannedUntil: { gte: DateTime.now().toJSDate() },
          liveStream: { creator: { liveStreams: { some: { id: body.liveStreamId } } } },
        },
      }),
    ]);

    if (!liveStream) {
      throw new WsException({ code: LiveStreamsErrorCodes.LIVE_STREAM_NOT_FOUND });
    }
    if (banExist) {
      throw new WsException({ code: LiveStreamsErrorCodes.LIVE_STREAM_USER_BANNED, metadata: banExist });
    }

    await this.prisma.$.liveStreamUserLevel.createMany({
      skipDuplicates: true,
      data: { userId: socket.data.id, creatorId: liveStream.creatorId },
    });

    const message = await this.prisma.$.liveStreamMessage.create({
      select: LiveStreamMessagePublicResponse.prismaSelect(),
      data: {
        message: body.message,
        senderId: socket.data.id,
        liveStreamId: liveStream.id,
        creatorId: liveStream.creatorId,
        provider: LiveStreamMessageProvider.INTERNAL,
        isStreamer: liveStream.creatorId === socket.data.id,
      },
    });

    await this.sendToLiveStream(message.liveStreamId, WebSocketEvent.NEW_CHAT_MESSAGE, message);
  }

  @UseGuards(AuthWsGuard)
  @AllowedRoles([UserRole.USER])
  @SubscribeMessage('send-kick-message')
  public async sendKickMessage(
    @MessageBody() body: SendLiveStreamMessageUserBody,
    @ConnectedSocket() socket: Socket<DefaultEventsMap, DefaultEventsMap, DefaultEventsMap, Pick<Express.User, 'id'>>,
  ) {
    const [liveStream, streamerToken, banExist] = await Promise.all([
      this.prisma.$.liveStream.findFirst({
        select: { id: true, provider: true },
        where: { id: body.liveStreamId },
      }),
      this.prisma.$.oAuthToken.findFirst({
        select: { accountId: true },
        where: { provider: ProviderEnum.KICK, user: { liveStreams: { some: { id: body.liveStreamId } } } },
      }),
      this.prisma.liveStreamBan.findFirst({
        select: { bannedUntil: true },
        where: {
          userId: socket.data.id,
          bannedUntil: { gte: DateTime.now().toJSDate() },
          liveStream: { creator: { liveStreams: { some: { id: body.liveStreamId } } } },
        },
      }),
    ]);

    if (!streamerToken) {
      throw new WsException({ code: OAuthErrorCodes.TOKEN_NOT_FOUND });
    }
    if (!liveStream || liveStream.provider !== LiveStreamProvider.KICK) {
      throw new WsException({ code: LiveStreamsErrorCodes.LIVE_STREAM_NOT_FOUND });
    }
    if (banExist) {
      throw new WsException({ code: LiveStreamsErrorCodes.LIVE_STREAM_USER_BANNED, metadata: banExist });
    }

    await this.apiKickService.sendChatMessage(socket.request.user!.id, streamerToken.accountId, body.message);
  }

  @UseGuards(AuthWsGuard)
  @AllowedRoles([UserRole.USER])
  @SubscribeMessage('send-twitch-message')
  public async sendTwitchMessage(
    @MessageBody() body: SendLiveStreamMessageUserBody,
    @ConnectedSocket() socket: Socket<DefaultEventsMap, DefaultEventsMap, DefaultEventsMap, Pick<Express.User, 'id'>>,
  ) {
    const [liveStream, streamerToken, banExist] = await Promise.all([
      this.prisma.$.liveStream.findFirst({
        select: { id: true, provider: true },
        where: { id: body.liveStreamId },
      }),
      this.prisma.$.oAuthToken.findFirst({
        select: { accountId: true },
        where: { provider: ProviderEnum.TWITCH, user: { liveStreams: { some: { id: body.liveStreamId } } } },
      }),
      this.prisma.liveStreamBan.findFirst({
        select: { bannedUntil: true },
        where: {
          userId: socket.data.id,
          bannedUntil: { gte: DateTime.now().toJSDate() },
          liveStream: { creator: { liveStreams: { some: { id: body.liveStreamId } } } },
        },
      }),
    ]);

    if (!streamerToken) {
      throw new WsException({ code: OAuthErrorCodes.TOKEN_NOT_FOUND });
    }
    if (!liveStream || liveStream.provider !== LiveStreamProvider.TWITCH) {
      throw new WsException({ code: LiveStreamsErrorCodes.LIVE_STREAM_NOT_FOUND });
    }
    if (banExist) {
      throw new WsException({ code: LiveStreamsErrorCodes.LIVE_STREAM_USER_BANNED, metadata: banExist });
    }

    await this.apiTwitchService.sendChatMessage(socket.request.user!.id, streamerToken.accountId, body.message);
  }

  public async syncWatchTimes(date: Date = DateTime.now().startOf('minute').toJSDate()) {
    await this.syncWatchTimesLocked(date);

    try {
      const nowMs = Date.now();
      const iso = new Date(nowMs).toISOString();
      const snapshot = await this.liveAnalytics.collect(nowMs, iso);
      await this.liveAnalytics.writeSnapshot(snapshot);
      await this.liveMetrics.write(snapshot);
      this.emitAnalytics(snapshot);
    } catch (e) {
      this.logger.warn(`live analytics publish failed: ${(e as Error).message}`);
    }
  }

  /**
   * The lock TTL must outlive the worst-case sync duration (the incident on
   * 2026-07-02 showed >10s runs under prime-time load, surfacing as "Failed to
   * release lock for key watchpoints-sync"), while staying below the 60s job
   * cadence so a crashed holder blocks at most one cycle.
   */
  @MurLock(55000, 'watchpoints-sync')
  public async syncWatchTimesLocked(date: Date = DateTime.now().startOf('minute').toJSDate()) {
    const liveStreams = await this.prisma.$.liveStream.findMany({
      select: { id: true, creator: { select: { id: true, isFaux: true } } },
      where: {
        isLive: true,
        isCasino: true,
        settings: {
          isAutoEarning: true,
          categories: { hasSome: [LiveStreamCategory.SLOTS, LiveStreamCategory.CASES] },
        },
      },
    });

    let streamsWithZeroWatchers = 0;

    const syncStream = async (stream: (typeof liveStreams)[number]) => {
      const trueSockets = await this.getTrueWatchSockets(stream.id, stream.creator.id);

      if (!trueSockets) {
        return;
      }

      // Dedupe watchers by user id: multiple sockets from the same user must
      // only credit once per minute per stream.
      const userIds = [...new Set(trueSockets.map((socket) => socket.data.id))];

      if (!userIds.length) {
        streamsWithZeroWatchers += 1;
        return;
      }

      const points = stream.creator.isFaux ? 0.1 : 1;

      await this.persistWatchpoints(stream.id, stream.creator.id, userIds, date, points);

      this.logger.debug(`Found ${userIds.length} watcher(s) for stream ${stream.id}`);
      this.runBestEffort(`send watchpoints update for stream ${stream.id}`, () =>
        this.sendToLiveStream(stream.id, WebSocketEvent.LIVE_STREAM_WATCHPOINTS_UPDATED, {}),
      );
    };

    // Bound the per-stream fan-out: every stream opens its own transaction, so
    // persisting all of them at once exhausts the Postgres pool under load.
    const results: PromiseSettledResult<void>[] = [];

    for (let index = 0; index < liveStreams.length; index += WATCHPOINTS_SYNC_CONCURRENCY) {
      const chunk = liveStreams.slice(index, index + WATCHPOINTS_SYNC_CONCURRENCY);
      results.push(...(await Promise.allSettled(chunk.map((stream) => syncStream(stream)))));
    }

    if (streamsWithZeroWatchers > 0) {
      this.logger.debug(`Zero watchers for ${streamsWithZeroWatchers} of ${liveStreams.length} live stream(s)`);
    }

    const rejected = results.filter((result): result is PromiseRejectedResult => result.status === 'rejected');

    if (!rejected.length) {
      return;
    }

    // Only fail the job when every stream failed: nothing was persisted, so a
    // BullMQ retry is safe. A retry of a partially-successful run would
    // re-increment points for the streams that already succeeded, so partial
    // failures are reported to Sentry instead of failing the job.
    if (rejected.length === results.length) {
      throw new AggregateError(
        rejected.map((result) => result.reason),
        `watchpoints sync: all ${results.length} streams failed`,
      );
    }

    for (const result of rejected) {
      Sentry.captureException(result.reason);
      this.logger.error(
        `watchpoints sync: ${rejected.length} of ${results.length} streams failed: ${this.getErrorMessage(result.reason)}`,
      );
    }
  }

  /**
   * Atomically persists watchpoint increments for a single stream using Prisma
   * syntax only. The method first creates missing rows with zero values
   * (`skipDuplicates: true`), then increments all targeted rows in bulk.
   *
   * The four statements are independent of each other's results, so they run
   * as a batch `$transaction` (single BEGIN/COMMIT round-trip) instead of an
   * interactive one: there is no 5s interactive-transaction timeout to expire
   * and the connection is held for as short a time as possible.
   */
  private async persistWatchpoints(streamId: string, creatorId: string, userIds: string[], date: Date, points: number) {
    const day = DateTime.fromJSDate(date).startOf('day').toJSDate();
    const pointsDecimal = new Prisma.Decimal(points.toString());

    await this.prisma.$.$transaction([
      this.prisma.$.liveStreamWatch.createMany({
        skipDuplicates: true,
        data: userIds.map((userId) => ({
          liveStreamId: streamId,
          userId,
          date: day,
          duration: 0,
          points: 0,
        })),
      }),
      this.prisma.$.liveStreamWatch.updateMany({
        where: { liveStreamId: streamId, userId: { in: userIds }, date: day },
        data: {
          duration: { increment: 1 },
          points: { increment: pointsDecimal },
        },
      }),
      this.prisma.$.liveStreamUserLevel.createMany({
        skipDuplicates: true,
        data: userIds.map((userId) => ({
          userId,
          creatorId,
          watchPoints: 0,
        })),
      }),
      this.prisma.$.liveStreamUserLevel.updateMany({
        where: { userId: { in: userIds }, creatorId },
        data: {
          watchPoints: { increment: pointsDecimal },
        },
      }),
    ]);
  }

  private async getTrueWatchSockets(streamId: string, creatorId: string) {
    try {
      const streamSockets = await this.server.in(`${WebsocketRoomPrefix.WATCH}${streamId}`).fetchSockets();
      return streamSockets.filter((socket) => socket.data.id && socket.data.id !== creatorId);
    } catch (error) {
      this.logger.warn(`Failed to fetch watchers for live stream ${streamId}: ${this.getErrorMessage(error)}`);
      return null;
    }
  }

  private runBestEffort(action: string, callback: () => unknown) {
    try {
      callback();
    } catch (error) {
      this.logger.warn(`${action} failed: ${this.getErrorMessage(error)}`);
    }
  }

  private getErrorMessage(error: unknown) {
    return error instanceof Error ? error.message : String(error);
  }
}
