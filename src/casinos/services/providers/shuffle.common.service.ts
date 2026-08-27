import { HttpService } from '@nestjs/axios';
import { InjectQueue } from '@nestjs/bullmq';
import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { Queue } from 'bullmq';
import crypto from 'crypto';
import { initializeApp } from 'firebase/app';
import { collection, getFirestore, onSnapshot, orderBy, Query, query, where } from 'firebase/firestore';
import { DateTime } from 'luxon';
import { SubscriptionReferralUserResponse } from 'src/casinos/dto/responses/subscription-referral.user.response';
import { WebSocketEvent } from 'src/websockets/websockets.enum';
import { WebSocketsGateway } from 'src/websockets/websockets.gateway';
import { ConfigService, CryptrService, IS_WEB, PrismaService } from '../../../../libs/common/src';
import { CasinoConnection, SubscriptionReferralStatus } from '../../../../libs/common/src/prisma/.generated/client';
import { Decimal } from '../../../../libs/common/src/prisma/.generated/internal/prismaNamespace';
import { CasinoProviderService } from '../../casinos.class';
import { PushWagerType, QueueName } from '../../casinos.enum';
import { ShuffleChatRoomsMessage, ShuffleReferralsResponse } from '../../dto/models/shuffle.models';
import { CasinosNotificationsService } from '../common/notifications.common.service';
import { CasinosWagersCommonService } from '../common/wagers.common.service';
import { CasinoProviderEnum } from 'prisma/seed/lists/casinos-providers.list';

@Injectable()
export class ShuffleCommonService implements CasinoProviderService, OnModuleInit, OnModuleDestroy {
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

  private readonly logger = new Logger(ShuffleCommonService.name);

  private static readonly verificationCodePattern = /\b\d{6}\b/g;

  private readonly unsubscibers: ReturnType<typeof onSnapshot>[] = [];

  private pusher?: ReturnType<typeof getFirestore>;

  private getPusher() {
    this.pusher ??= getFirestore(initializeApp({ projectId: 'shufflecomprod' }, 'shuffle'));
    return this.pusher;
  }

  private readonly rooms: string[] = [
    'ENGLISH',
    'RUSSIAN',
    'FRENCH',
    'JAPANESE',
    'TURKISH',
    'SPANISH',
    'KOREAN',
    'VIETNAMESE',
    'PORTUGUESE',
    'POLISH',
    'INDONESIAN',
  ];

  public onModuleInit() {
    if (IS_WEB) return;

    const pusher = this.getPusher();

    for (const room of this.rooms) {
      const source = query(
        collection(pusher, 'chat-rooms', room, 'messages'),
        where('deletedAt', '==', null),
        where('timestamp', '>=', DateTime.now().toJSDate()),
        orderBy('timestamp', 'asc'),
      ) as Query<ShuffleChatRoomsMessage>;

      const unsubscriber = onSnapshot(
        source,
        (snapshot) => snapshot.docChanges().forEach((message) => this.onChatMessage(message.doc.data())),
        (error) => this.logger.error('Firestore error:', error),
      );

      this.unsubscibers.push(unsubscriber);
    }
  }

  public async onModuleDestroy() {
    return this.unsubscibers.forEach((unsubscribe) => unsubscribe());
  }

  private async onChatMessage(message: ShuffleChatRoomsMessage) {
    const codes = message.text.match(ShuffleCommonService.verificationCodePattern)?.map(Number) ?? [];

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
        casinoUsername: message.username,
        status: SubscriptionReferralStatus.PENDING,
        provider: { default: CasinoProviderEnum.SHUFFLE },
      },
    });

    if (referral && message.text.includes(referral.verificationCode.toString())) {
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
      select: { id: true, userId: true, provider: true, apiToken: true },
      where: {
        id: casinoConnectionId,
        provider: { default: CasinoProviderEnum.SHUFFLE, isIntegrated: true },
      },
    });

    if (!connection) {
      await this.queue.removeJobScheduler(crypto.createHash('sha256').update(casinoConnectionId).digest('hex'));
      return this.logger.log('Casino connection not found:', casinoConnectionId);
    }

    const response = await this.httpService.axiosRef.get<ShuffleReferralsResponse[]>(
      `https://affiliate.shuffle.com/stats/${await this.tokenCryptr.decrypt(connection.apiToken)}`,
      { adapter: 'fetch', responseType: 'json' },
    );

    await this.casinosCommonService.pushUserWagers(
      PushWagerType.TOTAL,
      { creatorId: connection.userId, providerId: connection.provider.id },
      response.data.map((wager) => ({
        casinoUsername: String(wager.username),
        wagered: new Decimal(wager.wagerAmount),
      })),
    );
  }
}
