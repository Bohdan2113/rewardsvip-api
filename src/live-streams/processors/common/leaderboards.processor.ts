import { PrismaService } from '@app/common';
import { LiveStreamLeaderboard, LiveStreamLeaderboardStatus } from '@app/common/prisma/.generated/client';
import { InjectQueue, OnWorkerEvent, Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger, OnModuleInit } from '@nestjs/common';
import { CronExpression } from '@nestjs/schedule';
import * as Sentry from '@sentry/nestjs';
import { Job, Queue } from 'bullmq';
import crypto from 'crypto';
import { DateTime } from 'luxon';
import { QueueLeaderboardsTask, QueueName } from 'src/live-streams/live-streams.enum';
import { LiveStreamsLeaderboardsCommonService } from 'src/live-streams/services/common/live-streams-leaderboards.common.service';

@Processor(QueueName.LIVE_STREAMS_LEADERBOARDS_QUEUE, {
  concurrency: 100,
  lockDuration: 2 * 60 * 1000,
  stalledInterval: 30 * 1000,
})
export class LiveStreamsLeaderboardsProcessor extends WorkerHost implements OnModuleInit {
  constructor(
    @InjectQueue(QueueName.LIVE_STREAMS_LEADERBOARDS_QUEUE)
    private readonly queue: Queue<Pick<LiveStreamLeaderboard, 'id'>, QueueLeaderboardsTask>,

    private readonly prisma: PrismaService,
    private readonly leaderboardsCommonService: LiveStreamsLeaderboardsCommonService,
  ) {
    super();
  }

  private readonly logger = new Logger(LiveStreamsLeaderboardsProcessor.name);

  public async onModuleInit() {
    const [starts, ends] = await Promise.all([
      this.prisma.$.liveStreamLeaderboard.findMany({
        select: { id: true, startedAt: true, endedAt: true },
        where: { status: { equals: LiveStreamLeaderboardStatus.PENDING } },
      }),
      this.prisma.$.liveStreamLeaderboard.findMany({
        select: { id: true, startedAt: true, endedAt: true },
        where: { status: { not: LiveStreamLeaderboardStatus.FINISHED } },
      }),
    ]);

    await this.queue.addBulk(
      starts.map((leaderboard) => ({
        data: leaderboard,
        name: QueueLeaderboardsTask.START_LEADERBOARD,
        opts: {
          jobId: crypto
            .createHash('md5')
            .update(QueueLeaderboardsTask.START_LEADERBOARD)
            .update(leaderboard.id)
            .digest('hex'),
          delay: DateTime.fromJSDate(leaderboard.startedAt).diffNow('milliseconds').as('milliseconds'),
        },
      })),
    );

    await this.queue.addBulk(
      ends.map((leaderboard) => ({
        data: leaderboard,
        name: QueueLeaderboardsTask.COMPLETE_LEADERBOARD,
        opts: {
          jobId: crypto
            .createHash('md5')
            .update(QueueLeaderboardsTask.COMPLETE_LEADERBOARD)
            .update(leaderboard.id)
            .digest('hex'),
          delay: DateTime.fromJSDate(leaderboard.endedAt).diffNow('milliseconds').as('milliseconds'),
        },
      })),
    );

    await this.queue.upsertJobScheduler(
      QueueLeaderboardsTask.SYNC_LEADERBOARDS,
      { pattern: CronExpression.EVERY_MINUTE },
      { name: QueueLeaderboardsTask.SYNC_LEADERBOARDS },
    );
  }

  @OnWorkerEvent('failed')
  public async onFailed(job: Job<Pick<LiveStreamLeaderboard, 'id'>, void, QueueLeaderboardsTask>, error: Error) {
    Sentry.captureException(error, { data: job.data });
    this.logger.error(`Job ${job.name} failed`, job.data, error);
  }

  @OnWorkerEvent('completed')
  public async onSuccess(job: Job<Pick<LiveStreamLeaderboard, 'id'>, void, QueueLeaderboardsTask>) {
    this.logger.debug(`Job ${job.name} success`, job.data);
  }

  public async process(job: Job<Pick<LiveStreamLeaderboard, 'id'>, void, QueueLeaderboardsTask>) {
    switch (job.name) {
      case QueueLeaderboardsTask.SYNC_LEADERBOARDS: {
        return await this.leaderboardsCommonService.syncAllActiveLeaderboards();
      }
      case QueueLeaderboardsTask.START_LEADERBOARD: {
        return await this.leaderboardsCommonService.startLeaderboard(job.data.id!);
      }
      case QueueLeaderboardsTask.COMPLETE_LEADERBOARD: {
        return await this.leaderboardsCommonService.completeLeaderboard(job.data.id!);
      }
    }
  }
}
