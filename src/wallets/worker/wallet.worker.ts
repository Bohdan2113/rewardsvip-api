import { PrismaService } from '@app/common';
import { TransactionTag, TransactionType } from '@app/common/prisma/.generated/enums';
import { Decimal } from '@app/common/prisma/.generated/internal/prismaNamespace';
import { OnWorkerEvent, Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import * as Sentry from '@sentry/nestjs';
import { Job } from 'bullmq';
import { Prisma } from '../../../libs/common/src/prisma/.generated/client';
import { WALLET_RESET_QUEUE } from './constants/worker.constants';
import { ResetResult, WorkerJobDataPayload } from './type/reset-worker.type';

@Processor(WALLET_RESET_QUEUE, { concurrency: 1 })
export class WalletResetWorker extends WorkerHost {
  constructor(private readonly prisma: PrismaService) {
    super();
  }

  private readonly logger = new Logger(WalletResetWorker.name);

  @OnWorkerEvent('failed')
  public async onFailed(job: Job<WorkerJobDataPayload>, error: Error) {
    Sentry.captureException(error, { data: job.data });
    this.logger.error(`Execution job ${job.name} failed`, error.message);
  }

  @OnWorkerEvent('completed')
  public async onSuccess(job: Job<WorkerJobDataPayload, ResetResult>) {
    this.logger.debug(
      `Job ${job.name} done. ${job.returnvalue.totalBalance} tokens have been reset in ${job.returnvalue.totalCount} wallet${job.returnvalue.totalCount === 1 ? '' : 's'}`,
    );
  }

  public async process(job: Job<WorkerJobDataPayload>) {
    const { storeId, walletSettingId } = job.data;

    if (!storeId || !walletSettingId) {
      throw new Error(`Invalid job Data - storeId: ${storeId}, walletSettingId: ${walletSettingId}`);
    }

    const walletSetting = await this.prisma.$.walletCreatorSettings.findFirstOrThrow({
      where: { id: walletSettingId },
      select: { id: true, storeId: true },
    });

    if (storeId !== walletSetting.storeId) {
      throw new Error(`Store ID ${storeId} does not match wallet setting store ${walletSetting.storeId}`);
    }

    const transactionPayload: ResetResult = await this.prisma.$transaction(async (tx) => {
      const aggregateBalance = await tx.wallet.aggregate({
        where: { storeId: walletSetting.storeId },
        _sum: { balance: true },
      });

      const aggregatedBalance = aggregateBalance._sum.balance ?? new Decimal(0);

      const countBeforeReset = await tx.wallet.count({
        where: { storeId: walletSetting.storeId },
      });

      const wallets = await tx.wallet.findMany({
        where: { storeId: walletSetting.storeId },
        select: { id: true, balance: true },
      });

      await tx.transaction.createMany({
        data: wallets.map<Prisma.TransactionCreateManyInput>((wallet) => {
          return {
            tag: TransactionTag.SCHEDULER_RESET,
            type: TransactionType.RESET,
            walletId: wallet.id,
            amount: new Decimal(wallet.balance),
            beforeBalance: wallet.balance,
            afterBalance: 0,
          };
        }),
      });

      await tx.wallet.updateMany({
        where: { storeId: walletSetting.storeId },
        data: { balance: new Decimal(0) },
      });

      await tx.walletResetLog.create({
        data: {
          walletCount: countBeforeReset,
          erasedTokens: aggregatedBalance,
          walletCreatorSettingsId: walletSettingId,
        },
      });

      return { totalBalance: aggregatedBalance, totalCount: countBeforeReset };
    });

    return transactionPayload;
  }
}
