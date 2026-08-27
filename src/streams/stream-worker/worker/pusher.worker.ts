import { RedisService } from '@app/common';
import { OnWorkerEvent, Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import * as Sentry from '@sentry/nestjs';
import { Job } from 'bullmq';
import { REDIS_KEYS } from '../../constants/redis.constants';
import { WORKER_BATCH_SIZE } from '../config/worker.config';
import { STREAM_PUSHER_QUEUE } from '../constants/bull.constants';
import { WorkerExceptionError } from '../exception/worker.exception';
import { HashMapped } from '../type/worker.type';
import { parseStreamKey } from '../utils/parsed-hash.util';
import { WorkerBatchService } from './batch.service';
import { PusherService } from './pusher.service';

@Processor(STREAM_PUSHER_QUEUE, { concurrency: 10 })
export class ViewedStreamsPusher extends WorkerHost {
  constructor(
    private readonly redis: RedisService,
    private readonly pusherService: PusherService,
    private readonly batchService: WorkerBatchService,
  ) {
    super();
  }

  private readonly logger = new Logger(ViewedStreamsPusher.name);

  @OnWorkerEvent('failed')
  public async onFailed(job: Job, error: WorkerExceptionError) {
    await this.pusherService.recreateFailedHashes(error);

    Sentry.captureException(error, { data: job.data });
    this.logger.error(`Execution job ${job.name} failed`, error);
  }

  @OnWorkerEvent('completed')
  public async onSuccess(job: Job, streams: string[]) {
    this.logger.debug(`Execution job ${job.name} success`);

    if (!streams.length) {
      return;
    }

    try {
      await this.redis.workerClient.srem(REDIS_KEYS.workerBufferLocked(), ...streams);
      await this.pusherService.endStreams(streams);
    } catch (error) {
      this.logger.error(error);
    }
  }

  public async process(_job: Job) {
    const streams = await this.pusherService.getStreamsFromPendingWorkerBuffer();

    console.time('worker-process');
    for (const stream of streams) {
      const streamWithProvider = parseStreamKey(stream);

      if (!streamWithProvider) {
        return;
      }

      await this.pusherService.createWorkerSnapshots(streamWithProvider.streamId);

      let updateDbBatch: string[];
      do {
        updateDbBatch = await this.redis.workerClient.spop(
          REDIS_KEYS.streamViewHashKeySetSnapshot(streamWithProvider.streamId),
          WORKER_BATCH_SIZE,
        );
        if (updateDbBatch && updateDbBatch.length > 0) {
          const mapped: HashMapped[] = await this.pusherService.getViewHashTimeWatchedData(updateDbBatch);

          try {
            await this.batchService.batchData(mapped, streamWithProvider);
            await this.pusherService.removeCompletedSnapshotData(updateDbBatch);
          } catch (error) {
            this.logger.error(error);
            console.timeEnd('worker-process');
            throw new WorkerExceptionError('Work failed', {
              streamId: stream,
              hashKeys: updateDbBatch,
              streams: streams,
            });
          }
        }
      } while (updateDbBatch && updateDbBatch.length > 0);
    }
    console.timeEnd('worker-process');

    return streams;
  }
}
