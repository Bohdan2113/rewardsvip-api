import { IS_WEB, RedisService } from '@app/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { CronExpression } from '@nestjs/schedule';
import { Queue } from 'bullmq';
import { REDIS_KEYS } from '../../constants/redis.constants';
import { StreamRedisService } from '../../redis/stream-redis.service';
import { WORKER_BATCH_SIZE } from '../config/worker.config';
import { STREAM_PUSHER_QUEUE, STREAM_SCHEDULER_ID } from '../constants/bull.constants';
import { WorkerExceptionError } from '../exception/worker.exception';
import { EndMultipleStream, HashMapped } from '../type/worker.type';
import { parseStreamKey, parseStreamSnapshotKey } from '../utils/parsed-hash.util';

@Injectable()
export class PusherService implements OnModuleInit {
  private readonly logger = new Logger(PusherService.name);

  constructor(
    @InjectQueue(STREAM_PUSHER_QUEUE)
    private readonly pusher: Queue,
    private readonly redis: RedisService,
    private readonly streamRedisService: StreamRedisService,
  ) {}

  public async onModuleInit() {
    if (IS_WEB) return; // STREAM_SCHEDULER registration runs on the worker only

    this.logger.debug(`${STREAM_SCHEDULER_ID} started`);

    await this.streamRedisService.restartBufferAfterReload();

    await this.pusher.upsertJobScheduler(STREAM_SCHEDULER_ID, {
      pattern: CronExpression.EVERY_MINUTE,
      immediately: true,
    });
  }

  public async getStreamsFromPendingWorkerBuffer(): Promise<string[]> {
    const streams = await this.redis.workerClient.spop(REDIS_KEYS.workerBufferPending(), 10);

    if (!streams.length) {
      return [];
    }

    await this.redis.workerClient.sadd(REDIS_KEYS.workerBufferLocked(), ...streams);
    return streams;
  }

  public async createWorkerSnapshots(streamId: string) {
    const snapshot = await this.createPendingSetSnapshot(streamId);

    if (snapshot) {
      return;
    }

    await this.createViewHashSnapshots(streamId);
  }

  public async getViewHashTimeWatchedData(updateDbBatch: string[]): Promise<HashMapped[]> {
    const pipeline = this.redis.workerClient.pipeline();

    for (const [_, snapshotKey] of updateDbBatch.entries()) {
      pipeline.hget(snapshotKey, 'timeWatched');
    }

    const results = await pipeline.exec();

    if (!results) {
      return [];
    }

    return updateDbBatch.map((snapshotKey, idx) => {
      const hgetRes = results[idx]?.[1];

      return {
        snapshot: parseStreamSnapshotKey(snapshotKey),
        timeWatched: hgetRes as string,
      };
    });
  }

  public async removeCompletedSnapshotData(updateDbBatch: string[]) {
    await this.redis.workerClient.unlink(updateDbBatch);
  }

  public async recreateFailedHashes(error: WorkerExceptionError) {
    if (!error.meta) {
      return;
    }

    const { streamId, hashKeys, streams } = error.meta;

    const streamViewHashKeySetSnapshot = REDIS_KEYS.streamViewHashKeySetSnapshot(streamId);
    const pipeline = this.redis.workerClient.pipeline();

    pipeline.sadd(streamViewHashKeySetSnapshot, hashKeys);
    pipeline.srem(REDIS_KEYS.workerBufferLocked(), ...streams);
    pipeline.sadd(REDIS_KEYS.workerBufferPending(), ...streams);

    await pipeline.exec();
  }

  public async endStreams(streamsIdWithProvider: string[]) {
    const pairs: EndMultipleStream[] | null = streamsIdWithProvider
      .map((raw) => {
        const info = parseStreamKey(raw);

        if (!info) {
          return null;
        }

        return {
          streamId: info.streamId,
          flagKey: REDIS_KEYS.streamEndFlagKey(info.streamId),
          provider: info.provider,
        };
      })
      .filter(Boolean) as EndMultipleStream[];

    if (pairs.length === 0) {
      return;
    }

    const flagKeys = pairs.map((p) => p.flagKey);
    const flagValues = await this.redis.workerClient.mget(...flagKeys);
    const toEnd = pairs.filter((_, i) => Boolean(Number(flagValues[i]))).map((pair) => pair);

    if (toEnd.length === 0) {
      return;
    }
    await this.streamRedisService.clearStreamWithSubscriptionsMultiple(toEnd);
  }

  private async createPendingSetSnapshot(streamId: string) {
    const hashSetKey = REDIS_KEYS.streamViewKeySet(streamId);
    const hashSetSnapshotKey = REDIS_KEYS.streamViewKeySetSnapshot(streamId);

    try {
      await this.redis.workerClient.renamenx(hashSetKey, hashSetSnapshotKey);
      return false;
    } catch (error) {
      return true;
    }
  }

  private async createViewHashSnapshots(streamId: string) {
    const snapshotSetKey = REDIS_KEYS.streamViewKeySetSnapshot(streamId);
    const snapshotViewSetKey = REDIS_KEYS.streamViewHashKeySetSnapshot(streamId);

    let batch: string[];

    do {
      batch = await this.redis.workerClient.spop(snapshotSetKey, WORKER_BATCH_SIZE);

      if (!batch?.length) {
        break;
      }

      const transaction = this.redis.workerClient.multi();

      for (const originalKey of batch) {
        if (!originalKey) {
          continue;
        }

        const snapshotViewKey = REDIS_KEYS.streamViewSnapshotFromOriginal(originalKey);

        transaction.copy(originalKey, snapshotViewKey);
        transaction.hset(originalKey, 'timeWatched', 0);
        transaction.sadd(snapshotViewSetKey, snapshotViewKey);
      }
      await transaction.exec();
    } while (batch.length > 0);
  }
}
