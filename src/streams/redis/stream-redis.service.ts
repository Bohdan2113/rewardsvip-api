import { RedisService } from '@app/common';
import { Prisma } from '@app/common/prisma/.generated/client';
import { ProviderEnum } from '@app/common/prisma/.generated/enums';
import { Injectable, Logger } from '@nestjs/common';
import { DUPLICATE_MESSAGE_TTL, REDIS_KEYS } from '../constants/redis.constants';
import { WORKER_BATCH_SIZE } from '../stream-worker/config/worker.config';
import { EndMultipleStream } from '../stream-worker/type/worker.type';

@Injectable()
export class StreamRedisService {
  constructor(private readonly redis: RedisService) {}

  private readonly logger = new Logger(StreamRedisService.name);

  public async saveStreamAndSubscriber(streamId: string, provider: ProviderEnum, subscribers: string[]): Promise<void> {
    try {
      const transaction = this.redis.client.multi();

      if (subscribers.length) {
        transaction.sadd(REDIS_KEYS.streamSubscription(streamId), ...subscribers);
      }
      transaction.sadd(REDIS_KEYS.runningStreamSetKey(provider), streamId);
      transaction.set(REDIS_KEYS.streamEndFlagKey(streamId), 0);

      await transaction.exec();
    } catch (error) {
      this.logger.error(error);
    }
  }

  public async getWorkerExpiredMap(expiredKeys: string[]) {
    const pipeline = this.redis.workerClient.pipeline();

    for (const key of expiredKeys) {
      pipeline.hget(key, 'timeWatched');
    }

    return await pipeline.exec();
  }

  public async restartBufferAfterReload() {
    const pendingSet = REDIS_KEYS.workerBufferPending();
    const lockedSet = REDIS_KEYS.workerBufferLocked();
    await this.redis.workerClient.sunionstore(pendingSet, pendingSet, lockedSet);
  }

  public async endStream(streamId: string, provider: ProviderEnum) {
    try {
      const hashKey = REDIS_KEYS.workerBufferHashKey(streamId, provider);

      const [[, isPending], [, isLocked]] = (await this.redis.client
        .pipeline()
        .sismember(REDIS_KEYS.workerBufferPending(), hashKey)
        .sismember(REDIS_KEYS.workerBufferLocked(), hashKey)
        .set(REDIS_KEYS.streamEndFlagKey(streamId), 1)
        .exec()) as Array<[unknown, string]>;

      if (Number(isPending) === 0 && Number(isLocked) === 0) {
        await this.clearStreamWithSubscriptions(streamId, provider);
      }
    } catch (error) {
      this.logger.error(error);
    }
  }

  public async clearStreamWithSubscriptions(streamId: string, provider: ProviderEnum) {
    const subSetKey = REDIS_KEYS.streamSubscription(streamId);
    const runningKey = REDIS_KEYS.runningStreamSetKey(provider);
    const flagKey = REDIS_KEYS.streamEndFlagKey(streamId);

    try {
      let batch: string[];
      do {
        batch = await this.redis.workerClient.spop(subSetKey, WORKER_BATCH_SIZE);

        if (batch?.length) {
          const pipeline = this.redis.workerClient.pipeline();

          for (const subId of batch) {
            if (!subId) continue;
            const baseKey = REDIS_KEYS.streamView(streamId, subId);
            pipeline.unlink(REDIS_KEYS.streamExpiredViewKey(baseKey), baseKey);
            pipeline.unlink(REDIS_KEYS.streamViewSnapshot(streamId, subId));
            pipeline.unlink(REDIS_KEYS.streamViewTtlKey(streamId, subId));
          }

          await pipeline.exec();
        }
      } while (batch?.length);

      await this.redis.workerClient.pipeline().srem(runningKey, streamId).unlink([subSetKey, flagKey]).exec();
    } catch (error) {
      this.logger.error(`clearStreamWithSubscriptions(${streamId}) failed:`, error);
    }
  }

  public async clearStreamWithSubscriptionsMultiple(streams: EndMultipleStream[]) {
    try {
      const tasks = streams.map((stream) => this.clearStreamWithSubscriptions(stream.streamId, stream.provider));
      await Promise.all(tasks);
    } catch (error) {
      this.logger.error(error);
    }
  }

  public async isDuplicateMessage(streamId: string, messageId: string): Promise<boolean> {
    const duplicateKey = REDIS_KEYS.streamDuplicateMessageKey(streamId, messageId);

    const exists = await this.redis.client.exists(duplicateKey);

    if (exists) {
      return true;
    }

    await this.redis.client.pipeline().set(duplicateKey, 1, 'NX').expire(duplicateKey, DUPLICATE_MESSAGE_TTL).exec();
    return false;
  }

  public async addSubscriberToOnlineStream(
    subscriberAccountId: string,
    provider: Pick<Prisma.OAuthTokenModel, 'accountId'>,
  ) {
    await this.redis.client.sadd(REDIS_KEYS.streamSubscription(provider.accountId), subscriberAccountId);
  }

  public async deleteSubscriberFromOnlineStream(
    subscriberAccountId: string,
    provider: Pick<Prisma.OAuthTokenModel, 'accountId'>,
  ) {
    await this.redis.client.srem(REDIS_KEYS.streamSubscription(provider.accountId), subscriberAccountId);
  }
}
