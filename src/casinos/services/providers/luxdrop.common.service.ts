import { HttpService } from '@nestjs/axios';
import { InjectQueue } from '@nestjs/bullmq';
import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { Queue } from 'bullmq';
import crypto from 'crypto';
import { io } from 'socket.io-client';
import { SubscriptionReferralUserResponse } from 'src/casinos/dto/responses/subscription-referral.user.response';
import { WebSocketEvent } from 'src/websockets/websockets.enum';
import { WebSocketsGateway } from 'src/websockets/websockets.gateway';
import UserAgent from 'user-agents';
import { ConfigService, CryptrService, IS_WEB, PrismaService } from '../../../../libs/common/src';
import { CasinoConnection, SubscriptionReferralStatus } from '../../../../libs/common/src/prisma/.generated/client';
import { Decimal } from '../../../../libs/common/src/prisma/.generated/internal/prismaNamespace';
import { CasinoProviderService } from '../../casinos.class';
import { PushWagerType, QueueName } from '../../casinos.enum';
import { LuxdropChatRooms, LuxdropChatRoomsMessage, LuxdropReferralsResponse } from '../../dto/models/luxdrop.models';
import { CasinosNotificationsService } from '../common/notifications.common.service';
import { CasinosWagersCommonService } from '../common/wagers.common.service';
import { CasinoProviderEnum } from 'prisma/seed/lists/casinos-providers.list';

@Injectable()
export class LuxdropCommonService implements CasinoProviderService, OnModuleInit, OnModuleDestroy {
  constructor(
    @InjectQueue(QueueName.CASINOS_QUEUE)
    private readonly queue: Queue<Pick<CasinoConnection, 'id'>, CasinoProviderEnum>,
    private readonly config: ConfigService,
    private readonly prisma: PrismaService,
    private readonly httpService: HttpService,
    private readonly tokenCryptr: CryptrService,
    private readonly websockets: WebSocketsGateway,
    private readonly casinosCommonService: CasinosWagersCommonService,
    private readonly casinosNotificationsService: CasinosNotificationsService,
  ) {}

  private readonly logger = new Logger(LuxdropCommonService.name);

  private static readonly verificationCodePattern = /\b\d{6}\b/g;

  private pusher?: ReturnType<typeof io>;

  private getPusher() {
    this.pusher ??= io('wss://rt.luxdrop.com/events', {
      ackTimeout: 5000,
      autoConnect: true,
      reconnection: true,
      transports: ['websocket'],
      extraHeaders: { Origin: new URL('https://luxdrop.com').toString(), 'User-Agent': new UserAgent().toString() },
    });

    return this.pusher;
  }

  public async onModuleInit() {
    if (IS_WEB) return;

    const pusher = this.getPusher();

    pusher.on('connect', () => this.logger.log('Connection succesfull'));
    pusher.on('connect_error', (error) => this.logger.error('Connection error:', error.message));

    try {
      const rooms: LuxdropChatRooms = await pusher.emitWithAck('ChatGetRooms', null);

      pusher.on('ChatMessageUpdate', (message: LuxdropChatRoomsMessage) => this.onChatMessage(message));
      rooms.data.rooms.forEach((room: { id: string }) => pusher.emitWithAck('ChatJoin', { roomId: room.id }));
    } catch (error) {
      this.logger.error('Unable to get a list of rooms', error);
    }
  }

  public async onModuleDestroy() {
    return this.pusher && this.pusher.disconnect();
  }

  private async onChatMessage(message: LuxdropChatRoomsMessage) {
    const codes = message.message.content.match(LuxdropCommonService.verificationCodePattern)?.map(Number) ?? [];

    if (!codes.length) {
      return;
    }

    const referral = await this.prisma.$.subscriptionReferral.findFirst({
      select: {
        id: true,
        providerId: true,
        casinoUsername: true,
        verificationCode: true,
        subscription: { select: { subscriberId: true } },
      },
      where: {
        verificationCode: { in: codes },
        casinoUsername: message.message.user.username,
        status: SubscriptionReferralStatus.PENDING,
        provider: { default: CasinoProviderEnum.LUXDROP },
      },
    });

    if (referral && message.message.content.includes(referral.verificationCode.toString())) {
      await this.prisma.$.$transaction(async (tx) => {
        const updated = await tx.subscriptionReferral.update({
          where: { id: referral.id },
          data: { status: SubscriptionReferralStatus.APPROVED },
          select: SubscriptionReferralUserResponse.prismaSelect(),
        });

        await tx.casinoReferral.updateMany({
          where: { providerId: referral.providerId, userId: referral.subscription.subscriberId },
          data: { userId: null },
        });
        await tx.casinoReferral.updateMany({
          where: { providerId: referral.providerId, casinoUsername: referral.casinoUsername },
          data: { userId: referral.subscription.subscriberId },
        });

        await this.casinosNotificationsService.sendReferralRequestApprovedNotification(referral, tx);
        await this.websockets.sendToUser(referral.subscription.subscriberId, WebSocketEvent.REFERRAL_APPROVED, updated);
      });
    }
  }

  public async syncLeaderboard(casinoConnectionId: string): Promise<void> {
    const connection = await this.prisma.$.casinoConnection.findFirst({
      select: { id: true, userId: true, provider: true, refferalCode: true, apiToken: true },
      where: {
        id: casinoConnectionId,
        provider: { default: CasinoProviderEnum.LUXDROP, isIntegrated: true },
      },
    });

    if (!connection) {
      await this.queue.removeJobScheduler(crypto.createHash('sha256').update(casinoConnectionId).digest('hex'));
      return this.logger.log('Casino connection not found:', casinoConnectionId);
    }

    const response = await this.httpService.axiosRef.get<LuxdropReferralsResponse[]>(
      'https://api.luxdrop.com/external/affiliates',
      {
        adapter: 'fetch',
        responseType: 'json',
        params: { codes: [connection.refferalCode] },
        headers: { 'x-api-key': await this.tokenCryptr.decrypt(connection.apiToken) },
      },
    );

    await this.casinosCommonService.pushUserWagers(
      PushWagerType.TOTAL,
      { creatorId: connection.userId, providerId: connection.provider.id },
      response.data.map((wager) => ({
        casinoUsername: String(wager.username),
        wagered: new Decimal(wager.wagered),
      })),
    );
  }
}
