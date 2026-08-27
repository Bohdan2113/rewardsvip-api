import { PrismaService } from '@app/common';
import { LiveStreamProvider } from '@app/common/prisma/.generated/client';
import { InjectQueue, OnWorkerEvent, Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger, OnModuleInit } from '@nestjs/common';
import { CronExpression } from '@nestjs/schedule';
import * as Sentry from '@sentry/nestjs';
import { Job, Queue } from 'bullmq';
import { QueueName, QueueStreamsTask } from 'src/live-streams/live-streams.enum';
import { StreamsTwitchService } from 'src/live-streams/services/twitch/streams.twitch.service';

@Processor(QueueName.LIVE_STREAMS_STREAMS_TWITCH_QUEUE, {
  concurrency: 1,
  lockDuration: 5 * 60 * 1000,
  stalledInterval: 1 * 60 * 1000,
})
export class StreamsTwitchProcessor extends WorkerHost implements OnModuleInit {
  constructor(
    @InjectQueue(QueueName.LIVE_STREAMS_STREAMS_TWITCH_QUEUE)
    private readonly queue: Queue<void, void, QueueStreamsTask>,
    private readonly prisma: PrismaService,
    private readonly liveStreamsTwitchService: StreamsTwitchService,
  ) {
    super();
  }

  private readonly logger = new Logger(StreamsTwitchProcessor.name);

  public async onModuleInit() {
    const liveStreamsCount = await this.prisma.$.liveStream.count({
      where: { provider: LiveStreamProvider.TWITCH },
    });

    await this.queue.upsertJobScheduler(QueueStreamsTask.UPDATE_LIVE_STREAMS, {
      pattern: CronExpression.EVERY_5_MINUTES,
      immediately: !liveStreamsCount,
    });
    await this.queue.upsertJobScheduler(QueueStreamsTask.DELETE_CHAT_MESSAGES, {
      pattern: CronExpression.EVERY_5_MINUTES,
      immediately: !!liveStreamsCount,
    });
  }

  @OnWorkerEvent('error')
  public async onError(error: Error) {
    Sentry.captureException(error);
    this.logger.error(`Worker error: ${error.message}`, error.stack);
  }

  @OnWorkerEvent('failed')
  public async onFailed(job: Job<unknown, void, QueueStreamsTask>, error: Error) {
    Sentry.captureException(error, { extra: { jobName: job.name, jobData: job.data } });
    this.logger.error(`Job ${job.name} failed: ${error.message}; data=${this.stringifyJobData(job.data)}`, error.stack);
  }

  @OnWorkerEvent('completed')
  public async onSuccess(job: Job<unknown, void, QueueStreamsTask>) {
    this.logger.log(`Job ${job.name} success`);
  }

  public async process(job: Job<unknown, void, QueueStreamsTask>) {
    switch (job.name) {
      case QueueStreamsTask.UPDATE_LIVE_STREAMS: {
        return await this.liveStreamsTwitchService.updateLiveStreams();
      }
      case QueueStreamsTask.DELETE_CHAT_MESSAGES: {
        return await this.liveStreamsTwitchService.deleteStreamMessages();
      }
    }
  }

  private stringifyJobData(data: unknown): string {
    try {
      return JSON.stringify(data);
    } catch {
      return '[unserializable]';
    }
  }
}
