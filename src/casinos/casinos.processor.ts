import { InjectQueue, OnWorkerEvent, Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger, OnModuleInit } from '@nestjs/common';
import { CronExpression } from '@nestjs/schedule';
import * as Sentry from '@sentry/nestjs';
import { Job, Queue } from 'bullmq';
import crypto from 'node:crypto';
import { PrismaService } from '../../libs/common/src';
import { CasinoConnection } from '../../libs/common/src/prisma/.generated/client';
import { QueueName } from './casinos.enum';
import { CasinoConnectExecuteService } from './services/connect.execute.service';
import { CasinoProviderEnum } from 'prisma/seed/lists/casinos-providers.list';

@Processor(QueueName.CASINOS_QUEUE, { concurrency: 1000 })
export class CasinosProcessor extends WorkerHost implements OnModuleInit {
  constructor(
    @InjectQueue(QueueName.CASINOS_QUEUE)
    private readonly queue: Queue<Pick<CasinoConnection, 'id'>, CasinoProviderEnum>,
    private readonly prisma: PrismaService,
    private readonly casinoConnectExecuteService: CasinoConnectExecuteService,
  ) {
    super();
  }

  private readonly logger = new Logger(CasinosProcessor.name);

  public async onModuleInit() {
    const connections = await this.prisma.$.casinoConnection.findMany({
      where: { isFaux: false, provider: { isIntegrated: true } },
      select: { id: true, provider: { select: { default: true } } },
    });

    const schedulers = connections.map(async (connection) => {
      await this.queue.upsertJobScheduler(
        crypto.createHash('sha256').update(connection.id).digest('hex'),
        { pattern: CronExpression.EVERY_10_MINUTES, immediately: false },
        { name: connection.provider.default, data: connection },
      );
    });

    await Promise.all(schedulers);
  }

  @OnWorkerEvent('failed')
  public async onFailed(job: Job<Pick<CasinoConnection, 'id'>, void, CasinoProviderEnum>, error: Error) {
    Sentry.captureException(error, { data: job.data });
    this.logger.error(`Job ${job.name} failed`, job.data, error);
  }

  @OnWorkerEvent('completed')
  public async onSuccess(job: Job<Pick<CasinoConnection, 'id'>, void, CasinoProviderEnum>) {
    this.logger.debug(`Job ${job.name} success`, job.data);
  }

  public async process(job: Job<Pick<CasinoConnection, 'id'>, void, CasinoProviderEnum>) {
    return await this.casinoConnectExecuteService.connectionExecute(job.name, job.data.id);
  }
}
