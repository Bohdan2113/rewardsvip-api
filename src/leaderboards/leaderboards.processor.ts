import { InjectQueue, OnWorkerEvent, Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger, OnModuleInit } from '@nestjs/common';
import * as Sentry from '@sentry/nestjs';
import { Job, Queue } from 'bullmq';
import crypto from 'crypto';
import { DateTime } from 'luxon';
import { PrismaService } from '../../libs/common/src';
import { Leaderboard, LeaderboardStatus } from '../../libs/common/src/prisma/.generated/client';
import { QueueName, QueueTask } from './leaderboards.enum';
import { LeaderboardsCommonService } from './services/leaderboards.common.service';

@Processor(QueueName.LEADERBOARDS_QUEUE, { concurrency: 100 })
export class LeaderboardsProcessor extends WorkerHost implements OnModuleInit {
  constructor(
    @InjectQueue(QueueName.LEADERBOARDS_QUEUE)
    private readonly queue: Queue<Pick<Leaderboard, 'id'>, QueueTask>,

    private readonly prisma: PrismaService,
    private readonly leaderboardsCommonService: LeaderboardsCommonService,
  ) {
    super();
  }

  private readonly logger = new Logger(LeaderboardsProcessor.name);

  public async onModuleInit() {
    const [starts, ends] = await Promise.all([
      this.prisma.$.leaderboard.findMany({
        select: { id: true, startedAt: true, endedAt: true },
        where: { status: { equals: LeaderboardStatus.PENDING } },
      }),
      this.prisma.$.leaderboard.findMany({
        select: { id: true, startedAt: true, endedAt: true },
        where: { status: { not: LeaderboardStatus.FINISHED } },
      }),
    ]);

    await this.queue.addBulk(
      starts.map((leaderboard) => ({
        data: leaderboard,
        name: QueueTask.START_LEADERBOARD,
        opts: {
          jobId: crypto.createHash('md5').update(QueueTask.START_LEADERBOARD).update(leaderboard.id).digest('hex'),
          delay: DateTime.fromJSDate(leaderboard.startedAt).diffNow('milliseconds').as('milliseconds'),
        },
      })),
    );

    await this.queue.addBulk(
      ends.map((leaderboard) => ({
        data: leaderboard,
        name: QueueTask.COMPLETE_LEADERBOARD,
        opts: {
          jobId: crypto.createHash('md5').update(QueueTask.COMPLETE_LEADERBOARD).update(leaderboard.id).digest('hex'),
          delay: DateTime.fromJSDate(leaderboard.endedAt).diffNow('milliseconds').as('milliseconds'),
        },
      })),
    );
  }

  @OnWorkerEvent('failed')
  public async onFailed(job: Job<Pick<Leaderboard, 'id'>, void, QueueTask>, error: Error) {
    Sentry.captureException(error, { data: job.data });
    this.logger.error(`Job ${job.name} failed`, job.data, error);
  }

  @OnWorkerEvent('completed')
  public async onSuccess(job: Job<Pick<Leaderboard, 'id'>, void, QueueTask>) {
    this.logger.debug(`Job ${job.name} success`, job.data);
  }

  public async process(job: Job<Pick<Leaderboard, 'id'>, void, QueueTask>) {
    switch (job.name) {
      case QueueTask.START_LEADERBOARD: {
        return await this.leaderboardsCommonService.startLeaderboard(job.data.id);
      }
      case QueueTask.COMPLETE_LEADERBOARD: {
        return await this.leaderboardsCommonService.completeLeaderboard(job.data.id);
      }
    }
  }
}
