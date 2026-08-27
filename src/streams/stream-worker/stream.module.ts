import { IS_WORKER, RedisModule } from '@app/common';
import { BullMQAdapter } from '@bull-board/api/bullMQAdapter';
import { BullBoardModule } from '@bull-board/nestjs';
import { BullModule } from '@nestjs/bullmq';
import { Module } from '@nestjs/common';
import { days } from '@nestjs/throttler';
import { TransactionsModule } from 'src/transactions/transactions.module';
import { StreamRedisService } from '../redis/stream-redis.service';
import { STREAM_PUSHER_QUEUE } from './constants/bull.constants';
import { WorkerBatchService } from './worker/batch.service';
import { PusherService } from './worker/pusher.service';
import { ViewedStreamsPusher } from './worker/pusher.worker';

@Module({
  imports: [
    RedisModule,
    BullModule.registerQueue({
      name: STREAM_PUSHER_QUEUE,
      defaultJobOptions: {
        attempts: 2,
        backoff: { delay: 10000, type: 'exponential' },
        removeOnFail: { count: 1000, age: days(1) },
        removeOnComplete: { count: 1000, age: days(1) },
      },
    }),
    BullBoardModule.forFeature({
      name: STREAM_PUSHER_QUEUE,
      adapter: BullMQAdapter,
    }),

    TransactionsModule,
  ],
  // ViewedStreamsPusher (BullMQ consumer) runs only on the worker role; PusherService
  // stays (constructed on both) but its STREAM_SCHEDULER onModuleInit is web-gated.
  providers: [...(IS_WORKER ? [ViewedStreamsPusher] : []), PusherService, StreamRedisService, WorkerBatchService],
})
export class IntegrationStreamWorkerModule {}
