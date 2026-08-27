import { RedisService } from '@app/common';
import { Injectable, Logger } from '@nestjs/common';
import { REDIS_KEYS } from '../../constants/redis.constants';
import { FLOOD_WINDOW_MS, STREAM_KEY } from '../config/config';
import { ProducerPushMessage } from './types/producer.type';

@Injectable()
export class StreamProducer {
  private readonly logger = new Logger(StreamProducer.name);
  constructor(private readonly redis: RedisService) {}

  async pushMessage(payload: ProducerPushMessage) {
    const key = `${STREAM_KEY}`;
    const floodKey = REDIS_KEYS.streamFloodKey(payload.streamId, payload.userId);
    const subscribersKey = REDIS_KEYS.streamSubscription(payload.streamId);
    const runningStreamSetKey = REDIS_KEYS.runningStreamSetKey(payload.provider);
    const isStreamStarted = await this.redis.client.sismember(runningStreamSetKey, payload.streamId);

    if (!isStreamStarted) {
      return; // add stream to running-stream set; and subscriber.
    }

    const isSubscriber = await this.redis.client.sismember(subscribersKey, payload.userId);

    if (!isSubscriber) {
      return;
    }

    const created = await this.redis.client.set(floodKey, '1', 'PX', FLOOD_WINDOW_MS, 'NX');

    if (!created) {
      this.logger.warn('Flood detected');
      return;
    }

    await this.redis.client.xadd(
      key,
      'MAXLEN',
      '~',
      '5000',
      '*',
      'streamId',
      payload.streamId,
      'userId',
      payload.userId,
      'ts',
      payload.timestamp.toString(),
      'event',
      payload.event, // like, message, subs, gifts.
      'provider',
      payload.provider,
    );
  }
}
