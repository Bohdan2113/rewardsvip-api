import { InjectQueue, OnWorkerEvent, Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger, OnModuleInit } from '@nestjs/common';
import { CronExpression } from '@nestjs/schedule';
import * as Sentry from '@sentry/nestjs';
import { Job, Queue } from 'bullmq';
import { PRISMA_QUEUE } from './prisma.const';
import { QueueTask } from './prisma.enum';
import { PrismaService } from './prisma.service';

@Processor(PRISMA_QUEUE)
export class StatisticsProcessor extends WorkerHost implements OnModuleInit {
  private readonly logger = new Logger(StatisticsProcessor.name);

  constructor(
    @InjectQueue(PRISMA_QUEUE)
    private readonly queue: Queue<void, void, QueueTask>,
    private readonly prisma: PrismaService,
  ) {
    super();
  }

  public async onModuleInit(): Promise<void> {
    await this.queue.upsertJobScheduler(
      QueueTask.REFRESH_MATERIALIZED_VIEWS,
      { pattern: CronExpression.EVERY_10_MINUTES },
      { name: QueueTask.REFRESH_MATERIALIZED_VIEWS },
    );
  }

  @OnWorkerEvent('completed')
  public async onCompleted(job: Job<void, void, QueueTask>): Promise<void> {
    this.logger.debug(`Job ${job.name} completed`);
  }

  @OnWorkerEvent('failed')
  public async onFailed(job: Job<void, void, QueueTask>, error: Error): Promise<void> {
    Sentry.captureException(error, { data: { jobName: job.name } });
    this.logger.error(`Job ${job.name} failed`, error);
  }

  public async process(job: Job<void, void, QueueTask>): Promise<void> {
    switch (job.name) {
      case QueueTask.REFRESH_MATERIALIZED_VIEWS: {
        return await this.prisma.refreshMaterializedViews();
      }
    }
  }
}
