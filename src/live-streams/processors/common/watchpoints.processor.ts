import { PrismaService } from '@app/common';
import { InjectQueue, OnWorkerEvent, Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger, OnModuleInit } from '@nestjs/common';
import { CronExpression } from '@nestjs/schedule';
import * as Sentry from '@sentry/nestjs';
import { Job, Queue } from 'bullmq';
import { QueueLeaderboardsTask, QueueName } from 'src/live-streams/live-streams.enum';
import { LiveStreamsGateway } from 'src/live-streams/live-streams.gateway';

@Processor(QueueName.LIVE_STREAMS_WATCHPOINTS_QUEUE, {
  concurrency: 1,
  lockDuration: 2 * 60 * 1000,
  stalledInterval: 30 * 1000,
})
export class LiveStreamsWatchpointsProcessor extends WorkerHost implements OnModuleInit {
  constructor(
    @InjectQueue(QueueName.LIVE_STREAMS_WATCHPOINTS_QUEUE)
    private readonly queue: Queue<void, QueueLeaderboardsTask>,
    private readonly prisma: PrismaService,
    private readonly gateway: LiveStreamsGateway,
  ) {
    super();
  }

  private readonly logger = new Logger(LiveStreamsWatchpointsProcessor.name);

  public async onModuleInit() {
    // Remove the scheduler before upserting so a restart always produces the
    // next delayed iteration, even when the previous one was permanently
    // failed as stalled ("job stalled more than allowable limit") and left the
    // scheduler without a pending job.
    await this.queue.removeJobScheduler(QueueLeaderboardsTask.SYNC_WATCHPOINTS);

    await this.queue.upsertJobScheduler(
      QueueLeaderboardsTask.SYNC_WATCHPOINTS,
      { pattern: CronExpression.EVERY_MINUTE },
      { name: QueueLeaderboardsTask.SYNC_WATCHPOINTS },
    );
  }

  @OnWorkerEvent('failed')
  public async onFailed(job: Job<void, void, QueueLeaderboardsTask>, error: Error) {
    Sentry.captureException(error, { extra: { jobName: job.name, jobData: job.data } });
    this.logger.error(`Job ${job.name} failed: ${error.message}; data=${this.stringifyJobData(job.data)}`, error.stack);
  }

  @OnWorkerEvent('completed')
  public async onSuccess(job: Job<void, void, QueueLeaderboardsTask>) {
    this.logger.debug(`Job ${job.name} success`, job.data);
  }

  public async process(job: Job<void, void, QueueLeaderboardsTask>) {
    return await this.gateway.syncWatchTimes();
  }

  private stringifyJobData(data: unknown): string {
    try {
      return JSON.stringify(data);
    } catch {
      return '[unserializable]';
    }
  }
}
