import { PrismaService } from '@app/common';
import { ChallengeType, ProviderEnum, UserRole } from '@app/common/prisma/.generated/enums';
import { Injectable, Logger } from '@nestjs/common';
import { StreamRedisService } from '../redis/stream-redis.service';
import { StreamProducer } from '../stream-tracker/stream-producer/stream.producer';
import { ProducerPushMessage } from '../stream-tracker/stream-producer/types/producer.type';
import { StreamNotificationsService } from './stream.notifications.service';

@Injectable()
export class StreamService {
  private readonly logger = new Logger(StreamService.name);

  constructor(
    private readonly streamRedisService: StreamRedisService,
    private readonly streamProducer: StreamProducer,
    private readonly streamNotificationsService: StreamNotificationsService,
    private readonly prisma: PrismaService,
  ) {}

  public async startStream(streamerAccountId: string, provider: ProviderEnum): Promise<void> {
    const userWithChallenges = await this.getStreamerWithChallenges(streamerAccountId, provider);

    if (!userWithChallenges) {
      return;
    }

    const subscribers = await this.prisma.$.oAuthToken.findMany({
      where: {
        provider,
        user: {
          subscriptions: {
            some: { subscribedToId: userWithChallenges.user.id },
          },
        },
      },
      select: { accountId: true, userId: true },
    });

    const subProviderAccount = subscribers.map((sub) => sub.accountId);

    await this.prisma.$.oAuthToken.update({
      where: { provider_accountId: { accountId: streamerAccountId, provider } },
      select: { userId: true },
      data: { streamOnline: true },
    });

    await this.streamRedisService.saveStreamAndSubscriber(streamerAccountId, provider, subProviderAccount);
  }

  public async endStream(streamerAccountId: string, provider: ProviderEnum): Promise<void> {
    await this.prisma.$.oAuthToken.update({
      where: { provider_accountId: { accountId: streamerAccountId, provider } },
      select: { userId: true },
      data: { streamOnline: false },
    });

    await this.streamRedisService.endStream(streamerAccountId, provider);
  }

  public async pushMessage(messageId: string, payload: ProducerPushMessage): Promise<void> {
    const isDuplicateMessage = await this.streamRedisService.isDuplicateMessage(payload.streamId, messageId);

    if (!isDuplicateMessage) {
      await this.streamProducer.pushMessage(payload);
    }
  }

  private async getStreamerWithChallenges(streamerId: string, provider: ProviderEnum) {
    return await this.prisma.$.oAuthToken.findFirst({
      where: {
        accountId: streamerId,
        provider: provider,
        user: {
          roles: {
            has: UserRole.CREATOR,
          },
        },
      },
      include: {
        user: {
          include: {
            store: {
              include: {
                storeChallenges: {
                  select: { id: true },
                  where: {
                    challengeTemplate: {
                      type: ChallengeType.TIME_BASED,
                      provider: {
                        name: provider,
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    });
  }
}
