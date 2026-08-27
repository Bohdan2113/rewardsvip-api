import { RedisService } from '@app/common';
import { Injectable, Logger } from '@nestjs/common';
import { REDIS_KEYS } from '../../constants/redis.constants';
import { GROUP_NAME, USER_TTL_SEC } from '../config/config';
import { ParsedStreamMessage } from './type/consumer.type';

@Injectable()
export class BatchProcessorService {
  private readonly logger = new Logger();

  constructor(private readonly redis: RedisService) {}

  public async process(shardKey: string, messages: ParsedStreamMessage[]) {
    const multiGet = this.redis.client.multi();

    for (const msg of messages) {
      multiGet.hget(REDIS_KEYS.streamView(msg.streamId, msg.userId), 'lastTs');
    }

    const result = await multiGet.exec();

    if (!result) {
      return this.logger.error('batch-processor: empty result');
    }

    const lastTimestampList = result.map(([err, val]) => (err || val == null ? null : +val));
    const pipe = this.redis.client.pipeline();

    for (const [i, msg] of messages.entries()) {
      const lastTimestamp = lastTimestampList[i];
      const delta = lastTimestamp !== null ? msg.ts - lastTimestamp : 0;

      const viewKey = REDIS_KEYS.streamView(msg.streamId, msg.userId);
      const viewKeySet = REDIS_KEYS.streamViewKeySet(msg.streamId);
      const ttlKey = REDIS_KEYS.streamViewTtlKey(msg.streamId, msg.userId);
      const readyToSave = REDIS_KEYS.workerBufferPending();
      const lockKey = REDIS_KEYS.workerBufferLocked();

      pipe.hincrby(viewKey, 'timeWatched', delta);
      pipe.hset(viewKey, 'lastTs', msg.ts.toString());

      if (delta > 0) {
        pipe.sadd(viewKeySet, viewKey);
      }

      pipe.set(ttlKey, 1);
      pipe.expire(ttlKey, USER_TTL_SEC);
      pipe.xack(shardKey, GROUP_NAME, msg.id);

      if (delta) {
        const isLocked = await this.redis.client.sismember(
          lockKey,
          REDIS_KEYS.workerBufferHashKey(msg.streamId, msg.provider),
        );

        this.logger.debug('LOCKED', { result: !!isLocked, stream: msg.streamId });

        if (!isLocked && delta > 0) {
          pipe.sadd(readyToSave, REDIS_KEYS.workerBufferHashKey(msg.streamId, msg.provider));
        }
      }
    }
    await pipe.exec();
  }
}
