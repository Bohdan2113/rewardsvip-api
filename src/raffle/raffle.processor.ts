import { InjectQueue, OnWorkerEvent, Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger, OnModuleInit } from '@nestjs/common';
import * as Sentry from '@sentry/nestjs';
import { Job, Queue } from 'bullmq';
import crypto from 'crypto';
import { DateTime } from 'luxon';
import { PrismaService } from '../../libs/common/src';
import { RaffleStatus, StoreRaffle } from '../../libs/common/src/prisma/.generated/client';
import { QueueName, QueueTask } from './raffle.enum';
import { RaffleSystemService } from './services/raffle.system.service';

@Processor(QueueName.RAFFLES_QUEUE, { concurrency: 100 })
export class RaffleProcessor extends WorkerHost implements OnModuleInit {
  constructor(
    @InjectQueue(QueueName.RAFFLES_QUEUE)
    private readonly queue: Queue<Pick<StoreRaffle, 'id'>, QueueTask>,
    private readonly prisma: PrismaService,
    private readonly raffleSystemService: RaffleSystemService,
  ) {
    super();
  }

  private readonly logger = new Logger(RaffleProcessor.name);

  public async onModuleInit() {
    const [starts, ends] = await Promise.all([
      this.prisma.$.storeRaffle.findMany({
        select: { id: true, startAt: true, endAt: true },
        where: { status: { equals: RaffleStatus.PENDING } },
      }),
      this.prisma.$.storeRaffle.findMany({
        select: { id: true, startAt: true, endAt: true },
        where: { status: { not: RaffleStatus.FINISHED } },
      }),
    ]);

    await this.queue.addBulk(
      starts.map((raffle) => ({
        data: raffle,
        name: QueueTask.START_RAFFLE,
        opts: {
          jobId: crypto.createHash('md5').update(QueueTask.START_RAFFLE).update(raffle.id).digest('hex'),
          delay: DateTime.fromJSDate(raffle.startAt).diffNow('milliseconds').as('milliseconds'),
        },
      })),
    );

    await this.queue.addBulk(
      ends.map((raffle) => ({
        data: raffle,
        name: QueueTask.END_RAFFLE,
        opts: {
          jobId: crypto.createHash('md5').update(QueueTask.END_RAFFLE).update(raffle.id).digest('hex'),
          delay: DateTime.fromJSDate(raffle.endAt).diffNow('milliseconds').as('milliseconds'),
        },
      })),
    );
  }

  @OnWorkerEvent('failed')
  public async onFailed(job: Job<Pick<StoreRaffle, 'id'>, void, QueueTask>, error: Error) {
    Sentry.captureException(error, { data: job.data });
    this.logger.error(`Job ${job.name} failed`, job.data, error);
  }

  @OnWorkerEvent('completed')
  public async onSuccess(job: Job<Pick<StoreRaffle, 'id'>, void, QueueTask>) {
    this.logger.debug(`Job ${job.name} success`, job.data);
  }

  public async process(job: Job<Pick<StoreRaffle, 'id'>, void, QueueTask>) {
    switch (job.name) {
      case QueueTask.START_RAFFLE: {
        return await this.raffleSystemService.startRaffle(job.data.id);
      }
      case QueueTask.END_RAFFLE: {
        return await this.raffleSystemService.completeRaffle(job.data.id);
      }
    }
  }
}
