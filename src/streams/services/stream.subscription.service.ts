import { PrismaService } from '@app/common';
import { Prisma } from '@app/common/prisma/.generated/client';
import { ChallengeType, StoreChallengeStatus } from '@app/common/prisma/.generated/enums';
import { PrismaTransaction } from '@app/common/prisma/prisma.types';
import { Injectable } from '@nestjs/common';
import { StreamRedisService } from '../redis/stream-redis.service';

@Injectable()
export class StreamSubscriptionService {
  constructor(
    private readonly streamRedisService: StreamRedisService,
    private readonly prisma: PrismaService,
  ) {}

  public async subscribeUserToExistingStream(
    user: Express.User,
    creatorId: string,
    tx: PrismaTransaction = this.prisma.$,
  ): Promise<void> {
    const usersTokens = await tx.oAuthToken.findMany({
      select: { accountId: true, provider: true, streamOnline: true },
      where: { userId: user.id },
    });
    const creatorTokens = await tx.oAuthToken.findMany({
      select: { accountId: true, provider: true, streamOnline: true },
      where: {
        isFaux: false,
        userId: creatorId,
        streamOnline: true,
        provider: { in: usersTokens.map((token) => token.provider) },
      },
    });

    if (!creatorTokens.length) {
      return;
    }

    const existingChallenges = await tx.storeChallenge.findMany({
      select: { id: true },
      where: {
        store: { ownerId: creatorId },
        status: StoreChallengeStatus.ACTIVE,
        challengeTemplate: {
          type: ChallengeType.TIME_BASED,
          provider: { name: { in: creatorTokens.map((token) => token.provider) } },
        },
      },
    });

    if (!existingChallenges.length) {
      return;
    }

    for (const provider of creatorTokens) {
      const userProviderAccount = usersTokens.find((token) => token.provider === provider.provider);
      await this.streamRedisService.addSubscriberToOnlineStream(userProviderAccount!.accountId, provider);
    }
  }

  public async subscribeUserToExistingStreamAfterConnectSocial(
    userId: string,
    oauth: Pick<Prisma.OAuthTokenModel, 'provider' | 'accountId'>,
    tx: PrismaTransaction = this.prisma.$,
  ): Promise<void> {
    const subscriptions = await tx.user.findMany({
      where: {
        subscribers: {
          some: {
            subscriberId: userId,
          },
        },
        oauthTokens: {
          some: {
            provider: oauth.provider,
            streamOnline: true,
          },
        },
        store: {
          storeChallenges: {
            some: {
              status: StoreChallengeStatus.ACTIVE,
              challengeTemplate: {
                type: ChallengeType.TIME_BASED,
                provider: {
                  name: oauth.provider,
                },
              },
            },
          },
        },
      },
      select: { id: true, oauthTokens: { select: { provider: true, accountId: true } } },
    });

    if (!subscriptions.length) {
      return;
    }

    for (const subscription of subscriptions) {
      const creatorProviderAccount = subscription.oauthTokens.find((token) => token.provider === oauth.provider)!;
      await this.streamRedisService.addSubscriberToOnlineStream(oauth.accountId, creatorProviderAccount);
    }
  }

  public async unsubscribeUserFromExistingStream(
    userTokens: Pick<Prisma.OAuthTokenModel, 'provider' | 'accountId' | 'streamOnline'>[],
    creatorTokens: Pick<Prisma.OAuthTokenModel, 'provider' | 'accountId' | 'streamOnline'>[],
  ): Promise<void> {
    const intersection = creatorTokens.filter(
      (item) => userTokens.some((token) => token.provider === item.provider) && item.streamOnline,
    );

    if (!intersection.length) {
      return;
    }

    for (const provider of intersection) {
      const userProviderAccount = userTokens.find((token) => token.provider === provider.provider);
      await this.streamRedisService.deleteSubscriberFromOnlineStream(userProviderAccount!.accountId, provider);
    }
  }
}
