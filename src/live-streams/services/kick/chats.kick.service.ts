import { IS_WEB, PrismaService } from '@app/common';
import { Prisma } from '@app/common/prisma/.generated/client';
import { LiveStreamMessageProvider, LiveStreamProvider, ProviderEnum } from '@app/common/prisma/.generated/enums';
import { InjectQueue } from '@nestjs/bullmq';
import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { Queue } from 'bullmq';
import Pusher from 'pusher-js';
import { LiveStreamMessagePublicResponse } from 'src/live-streams/dto/responses/live-stream-message.public.response';
import { QueueChatsTask, QueueName, WebSocketEvent } from 'src/live-streams/live-streams.enum';
import { LiveStreamsGateway } from 'src/live-streams/live-streams.gateway';
import { KickChannelResponse, KickWebSocketMessagePayload } from 'src/live-streams/live-streams.type';
import { ApiKickService } from 'src/live-streams/services/kick/api.kick.service';

@Injectable()
export class ChatsKickService implements OnModuleInit, OnModuleDestroy {
  constructor(
    @InjectQueue(QueueName.LIVE_STREAMS_CHATS_KICK_QUEUE)
    private readonly queue: Queue<KickWebSocketMessagePayload, void, QueueChatsTask>,

    private readonly api: ApiKickService,
    private readonly prisma: PrismaService,
    private readonly webSockets: LiveStreamsGateway,
  ) {}

  private readonly logger = new Logger(ChatsKickService.name);

  private readonly servers: { appKey: string; cluster: string }[] = [
    { appKey: '73aa60a071d0943a6b3e', cluster: 'mt1' },
    { appKey: '32cbd69e4b950bf97679', cluster: 'us2' },
    { appKey: 'dd11c46dae0376080879', cluster: 'us3' },
  ];

  // Lazily constructed on the worker role only: `pusher-js` auto-connects a ready
  // instance on construction, so building these eagerly would open 3 websockets on
  // the web role too and re-couple ingestion to the API. (2026-06-20 worker-split.)
  private pushers: Pusher[] = [];

  public async onModuleInit() {
    if (IS_WEB) return; // Kick chat ingestion + Pusher connections run on the worker only

    this.pushers = this.servers.map((server) => {
      return new Pusher(server.appKey, {
        forceTLS: true,
        enableStats: false,
        cluster: server.cluster,
        enabledTransports: ['ws'],
      });
    });

    this.pushers.forEach((pusher) => {
      pusher.bind('App\\Events\\ChatMessageEvent', async (payload: KickWebSocketMessagePayload) => {
        await this.queue.add(QueueChatsTask.PROCESS_CHAT_MESSAGE, payload, { jobId: payload.id });
      });
    });
  }

  public async onModuleDestroy() {
    return this.pushers.forEach((pusher) => pusher.disconnect());
  }

  public async subscribeChats(channels: KickChannelResponse[]) {
    const tokens = await this.prisma.$.oAuthToken.findMany({
      select: { accountSlug: true, accountChatId: true },
      where: {
        provider: ProviderEnum.KICK,
        accountSlug: { in: channels.map((channel) => channel.slug) },
      },
    });

    for await (const chatroom of this.api.metadata(tokens.map((channel) => channel.accountSlug!))) {
      const updates = await this.prisma.$.oAuthToken.updateManyAndReturn({
        select: { userId: true, streamSubscribers: true },
        where: {
          OR: [
            { provider: ProviderEnum.KICK, accountId: chatroom.user_id.toString() },
            { provider: ProviderEnum.KICK, accountSlug: chatroom.slug.toLowerCase() },
          ],
        },
        data: {
          streamSubscribers: chatroom.followers_count,
          accountChatId: chatroom.chatroom.id.toString(),
        },
      });

      await this.prisma.$.user.updateMany({
        where: { id: { in: updates.map((update) => update.userId) } },
        data: { subscribersExternalCount: Math.max(0, ...updates.map((update) => update.streamSubscribers)) },
      });

      this.pushers
        .filter((pusher) => !pusher.channels.find(`chatrooms.${chatroom.chatroom.id}.v2`))
        .forEach((pusher) => pusher.subscribe(`chatrooms.${chatroom.chatroom.id}.v2`));
    }
  }

  public async processMessage(payload: KickWebSocketMessagePayload) {
    const [liveStream, userToken] = await Promise.all([
      this.prisma.$.liveStream.findFirst({
        orderBy: { createdAt: 'desc' },
        select: { id: true, slug: true, creatorId: true },
        where: {
          isLive: true,
          provider: LiveStreamProvider.KICK,
          creator: { oauthTokens: { some: { accountChatId: payload.chatroom_id.toString() } } },
        },
      }),
      this.prisma.$.oAuthToken.findFirst({
        select: { userId: true },
        where: { provider: ProviderEnum.KICK, accountSlug: payload.sender.slug.toString() },
      }),
    ]);

    if (!liveStream) {
      return this.logger.log(`Livestream for chatroom ${payload.chatroom_id} not found.`);
    }

    if (userToken) {
      await this.prisma.$.liveStreamUserLevel.createMany({
        skipDuplicates: true,
        data: { userId: userToken.userId, creatorId: liveStream.creatorId },
      });
    }

    // Split INSERT and SELECT: keep the write transaction minimal (no JOIN inside COMMIT),
    // then fetch full message data in a separate read query to avoid ~800ms COMMIT contention
    // under high concurrency (see: rewards-vip WAL flush issue 2026-06-29).
    const created = await this.prisma.$.liveStreamMessage.create({
      select: { id: true },
      data: {
        externalId: payload.id,
        message: payload.content,
        liveStreamId: liveStream.id,
        creatorId: liveStream.creatorId,
        externalSender: payload.sender.username,
        provider: LiveStreamMessageProvider.KICK,
        isStreamer: liveStream.slug === payload.sender.slug,
        senderId: userToken ? userToken.userId : Prisma.skip,
      },
    });

    const message = await this.prisma.$.liveStreamMessage.findUniqueOrThrow({
      select: LiveStreamMessagePublicResponse.prismaSelect(),
      where: { id: created.id },
    });

    return this.webSockets.sendToLiveStream(message.liveStreamId, WebSocketEvent.NEW_CHAT_MESSAGE, message);
  }
}
