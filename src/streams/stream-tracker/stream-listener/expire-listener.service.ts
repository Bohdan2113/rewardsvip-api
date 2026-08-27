import { IS_WEB, RedisService } from '@app/common';
import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import Redis from 'ioredis';
import Redlock from 'redlock';
import { REDIS_KEYS } from '../../constants/redis.constants';
import { parseTTLKey } from './utils/parsed-ttl.util';

@Injectable()
export class ExpireListenerService implements OnModuleInit, OnModuleDestroy {
  constructor(private readonly redis: RedisService) {}

  private sub!: Redis;
  private pub!: Redis;
  private redlock!: Redlock;

  public async onModuleInit() {
    if (IS_WEB) return; // Redis keyspace-expiry listener runs on the worker only

    this.sub = this.redis.client.duplicate();
    this.pub = this.redis.client.duplicate();
    this.redlock = new Redlock([this.pub], { retryCount: 0 });

    this.sub.subscribe(`__keyevent@0__:expired`);
    this.sub.on('message', (_, key) => {
      if (!key.endsWith(':ttl')) return;
      this.onExpire(key).catch(console.error);
    });
  }

  public async onModuleDestroy() {
    if (IS_WEB) return; // sub/pub were never created on web

    this.sub.disconnect();
    this.pub.disconnect();
  }

  private async onExpire(expiredKey: string) {
    const lock = await this.redlock.acquire([`lock:${expiredKey}`], 5000);

    try {
      const hashKey = parseTTLKey(expiredKey);

      if (!hashKey) {
        return;
      }

      const expiredViewKey = REDIS_KEYS.streamExpiredViewKey(hashKey.baseKey);
      const hashSeKet = REDIS_KEYS.streamViewKeySet(hashKey.streamId);

      const pipe = this.pub.pipeline();

      pipe.hget(hashKey.baseKey, 'timeWatched');
      pipe.hget(expiredViewKey, 'timeWatched');

      const results = await pipe.exec();

      if (!results) {
        return;
      }

      const [existKeyValue, expiredKeyValue] = results.map((pair) => pair[1]);

      const transaction = this.pub.multi();

      if (!existKeyValue || +existKeyValue === 0) {
        transaction.unlink(hashKey.baseKey);
        return await transaction.exec();
      }

      if (expiredKeyValue) {
        transaction.hincrby(`${hashKey.baseKey}`, 'timeWatched', +expiredKeyValue);
      }

      transaction.del(expiredViewKey, 'timeWatched');
      transaction.renamenx(hashKey.baseKey, expiredViewKey);
      transaction.srem(hashSeKet, hashKey.baseKey);

      await transaction.exec();
    } finally {
      await lock.release();
    }
  }
}
