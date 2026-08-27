import { ConfigService, IS_WEB, PrismaService } from '@app/common';
import { Prisma } from '@app/common/prisma/.generated/client';
import { LiveStreamMessageProvider, LiveStreamProvider, ProviderEnum } from '@app/common/prisma/.generated/enums';
import { InjectQueue } from '@nestjs/bullmq';
import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { HelixUser } from '@twurple/api';
import { RefreshingAuthProvider } from '@twurple/auth';
import { ChatClient, ChatMessage } from '@twurple/chat';
import { Queue } from 'bullmq';
import { LiveStreamMessagePublicResponse } from 'src/live-streams/dto/responses/live-stream-message.public.response';
import { QueueChatsTask, QueueName, WebSocketEvent } from 'src/live-streams/live-streams.enum';
import { LiveStreamsGateway } from 'src/live-streams/live-streams.gateway';
import { TwitchWebSocketMessagePayload } from 'src/live-streams/live-streams.type';
import { ApiTwitchService } from 'src/live-streams/services/twitch/api.twitch.service';

@Injectable()
export class ChatsTwitchService implements OnModuleInit, OnModuleDestroy {
  constructor(
    @InjectQueue(QueueName.LIVE_STREAMS_CHATS_TWITCH_QUEUE)
    private readonly queue: Queue<TwitchWebSocketMessagePayload, void, QueueChatsTask>,

    private readonly api: ApiTwitchService,
    private readonly config: ConfigService,
    private readonly prisma: PrismaService,
    private readonly webSockets: LiveStreamsGateway,
  ) {}

  private readonly provider = new RefreshingAuthProvider({
    clientId: this.config.get('TWITCH_CLIENT_ID'),
    clientSecret: this.config.get('TWITCH_SECRET'),
  });

  private readonly pusher = new ChatClient({
    readOnly: true,
    webSocket: true,
    // authProvider: this.provider,
    rejoinChannelsOnReconnect: true,
  });

  private readonly logger = new Logger(ChatsTwitchService.name);

  public async onModuleInit() {
    if (IS_WEB) return; // Twitch chat ingestion (ChatClient.connect) runs on the worker only
    await this.pusher.onAuthenticationSuccess(async () => {
      await this.logger.log(`Successful connecting to pusher`);
    });
    await this.pusher.onAuthenticationFailure(async (error) => {
      await this.logger.error(`Error connecting to pusher: ${error}`);
    });
    await this.pusher.onMessage(async (channel: string, user: string, text: string, msg: ChatMessage) => {
      await this.queue.add(QueueChatsTask.PROCESS_CHAT_MESSAGE, { channel, user, text, msg }, { jobId: msg.id });
    });

    return await this.pusher.connect();
  }

  public async onModuleDestroy() {
    if (IS_WEB) return; // never connected on web
    await this.pusher.quit();
  }

  public async subscribeChats(channels: HelixUser[]) {
    const tokens = await this.prisma.$.oAuthToken.findMany({
      select: { accountSlug: true, accountChatId: true },
      where: {
        provider: ProviderEnum.TWITCH,
        accountSlug: {
          in: channels.map((channel) => channel.name),
          notIn: this.pusher.currentChannels.map((channel) => channel),
        },
      },
    });

    await Promise.all(tokens.map((token) => this.pusher.join(token.accountSlug!)));
  }

  public async processMessage(payload: TwitchWebSocketMessagePayload) {
    const [liveStream, userToken] = await Promise.all([
      this.prisma.$.liveStream.findFirst({
        orderBy: { createdAt: 'desc' },
        select: { id: true, slug: true, creatorId: true },
        where: {
          isLive: true,
          provider: LiveStreamProvider.TWITCH,
          creator: { oauthTokens: { some: { accountSlug: payload.channel } } },
        },
      }),
      this.prisma.$.oAuthToken.findFirst({
        select: { userId: true },
        where: { provider: ProviderEnum.TWITCH, accountSlug: payload.user },
      }),
    ]);

    if (!liveStream) {
      return this.logger.log(`Livestream for chatroom ${payload.channel} not found.`);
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
        message: payload.text,
        liveStreamId: liveStream.id,
        creatorId: liveStream.creatorId,
        externalSender: payload.user,
        provider: LiveStreamMessageProvider.TWITCH,
        isStreamer: liveStream.slug === payload.user,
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
